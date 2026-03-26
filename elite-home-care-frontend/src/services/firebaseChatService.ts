/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  addDoc,
  collection,
  doc,
  DocumentReference,
  FieldValue,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  deleteField,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../config/firebase';

// --- Types ---
export interface UserDetails {
  name: string;
  avatarUrl?: string;
  [key: string]: any;
}

export interface UserChatRef {
  chat: DocumentReference;
  receiver: DocumentReference;
  userDetails: UserDetails;
  lastMessage?: DocumentReference;
  lastMessageTime?: Timestamp | FieldValue;
  unreadCount?: number;
  pinned?: boolean;
  lastMessageData?: any;
  receiverData?: any;
}
export interface Message {
  messageId: string;
  senderId: string;
  text: string;
  timestamp: Timestamp | FieldValue | null;
  type: string;
  fileUrl?: string;
  isSeen: boolean;
  isDeleted?: boolean;
}

// --- Helpers ---

// Update or add the user's FCM token in Firestore
export const updateUserFcmToken = async (userId: string, fcmToken: string) => {
  if (!userId || !fcmToken) return;
  await updateDoc(doc(db, 'users', userId), {
    fcmToken,
  });
};

// Update lastUpdated for a user with formatted timestamp
export const updateUserLastUpdated = async (userId: string) => {
  if (!userId) return;
  const now = new Date();
  // Format: 8 July 2025 at 16:23:47 UTC+5:30
  const formatted = now
    .toLocaleString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZoneName: 'short',
    })
    .replace(',', ' at');

  await updateDoc(doc(db, 'users', userId), {
    lastUpdated: formatted,
  });
};

// Ensure a user exists in Firestore, create if not
export const ensureUserExists = async (
  userId: string,
  userInfo: any,
  fcmToken?: string
) => {
  // Always provide a fallback name and avatar
  const info = {
    name: userInfo?.name || 'Unknown User',
    avatarUrl: userInfo?.avatarUrl || '',
    profilePicture: userInfo?.profilePicture || userInfo?.avatarUrl || '',
    lastUpdated: serverTimestamp(),
    fcmToken: fcmToken || '',
    ...userInfo,
  };

  console.log(`Ensuring user exists - ID: ${userId}`, info);

  const userRef = doc(db, 'users', userId);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    console.log(`Creating new user: ${userId}`);
    await setDoc(userRef, info);
  } else {
    // Update existing user with new info
    console.log(`Updating existing user: ${userId}`);
    const updateData: any = {
      ...info,
      lastUpdated: serverTimestamp(),
    };
    if (fcmToken) {
      updateData.fcmToken = fcmToken;
    }
    await updateDoc(userRef, updateData);
  }
};

// Build a deterministic key for a pair of users
const buildMemberPairKey = (a: string, b: string) => [a, b].sort().join('_');

// Get or create a chatId for two users, and ensure user chat refs are set
export const getOrCreateChatId = async (
  userId1: string,
  userId2: string,
  userInfo: Record<string, any>,
  fcmToken?: string
): Promise<string> => {
  console.log(userId1, 'first');
  console.log(userId2, 'second');
  console.log(userInfo, 'userInfo');

  // Always provide fallback info for both users
  const info1 = userInfo[userId1] || { name: 'Unknown User', avatarUrl: '' };
  const info2 = userInfo[userId2] || { name: 'Unknown User', avatarUrl: '' };

  // Ensure both users exist in Firestore
  await Promise.all([
    ensureUserExists(userId1, info1, fcmToken),
    ensureUserExists(userId2, info2, ''),
  ]);

  // Sort user IDs to ensure unique chat for any pair
  const members = [userId1, userId2].sort();
  const memberPairKey = buildMemberPairKey(userId1, userId2);
  const chatsCol = collection(db, 'chats');

  // Prefer deterministic lookup by memberPairKey; fall back to members array to support legacy docs
  const chatQuery = query(chatsCol, where('memberPairKey', '==', memberPairKey));
  let chatSnapshot = await getDocs(chatQuery);

  // Legacy fallback: some chats may not have memberPairKey yet
  if (chatSnapshot.empty) {
    const legacyQuery = query(chatsCol, where('members', '==', members));
    chatSnapshot = await getDocs(legacyQuery);
  }

  let chatId: string;
  let chatRef: DocumentReference;

  if (!chatSnapshot.empty) {
    chatId = chatSnapshot.docs[0].id;
    chatRef = doc(db, 'chats', chatId);

    // Update userDetails in existing chat document to ensure it's up-to-date
    const cleanedUserDetails: Record<string, any> = {};

    [userId1, userId2].forEach(userId => {
      const userDetail = userInfo[userId] || {};
      const cleanedDetail: any = {
        name: userDetail.name || 'Unknown User',
      };

      if (userDetail.avatarUrl) cleanedDetail.avatarUrl = userDetail.avatarUrl;
      if (userDetail.profilePicture)
        cleanedDetail.profilePicture = userDetail.profilePicture;

      cleanedUserDetails[userId] = cleanedDetail;
    });

    await updateDoc(chatRef, {
      userDetails: cleanedUserDetails,
      type: 'individual', // Ensure existing chats have the type field
      lastUpdated: serverTimestamp(),
      memberPairKey,
      members,
    });
  } else {
    // Create new chat with userDetails included
    const cleanedUserDetailsForNew: Record<string, any> = {};

    [userId1, userId2].forEach(userId => {
      const userDetail = userInfo[userId] || {};
      const cleanedDetail: any = {
        name: userDetail.name || 'Unknown User',
      };

      if (userDetail.avatarUrl) cleanedDetail.avatarUrl = userDetail.avatarUrl;
      if (userDetail.profilePicture)
        cleanedDetail.profilePicture = userDetail.profilePicture;

      cleanedUserDetailsForNew[userId] = cleanedDetail;
    });

    const chatDoc = await addDoc(chatsCol, {
      members,
      memberPairKey,
      type: 'individual',
      isGroup: false,
      createdAt: serverTimestamp(),
      lastMessageTime: serverTimestamp(),
      userDetails: cleanedUserDetailsForNew,
    });
    chatId = chatDoc.id;
    chatRef = chatDoc;
  }

  // Set user chat refs for both users
  const user1Ref = doc(db, 'users', userId1);
  const user2Ref = doc(db, 'users', userId2);

  await Promise.all([
    setDoc(
      doc(db, 'users', userId1, 'chats', chatId),
      {
        chat: chatRef,
        receiver: user2Ref,
        userDetails: userInfo[userId2] || {},
        unreadCount: 0,
        pinned: false,
      },
      { merge: true }
    ),

    setDoc(
      doc(db, 'users', userId2, 'chats', chatId),
      {
        chat: chatRef,
        receiver: user1Ref,
        userDetails: userInfo[userId1] || {},
        unreadCount: 0,
        pinned: false,
      },
      { merge: true }
    ),
  ]);

  return chatId;
};

// Send a message and update chatRefs for both users
export const sendMessage = async (
  chatId: string,
  senderId: string,
  receiverId: string,
  messageText: string,
  type: string = 'text',
  fileUrl: string = ''
) => {
  const timestamp = serverTimestamp();
  const chatRef = doc(db, 'chats', chatId);
  const messageRef = doc(collection(db, 'chats', chatId, 'messages'));

  const messageData: Message = {
    messageId: messageRef.id,
    senderId,
    text: messageText,
    timestamp,
    type,
    fileUrl,
    isSeen: false,
  };

  console.log('messageData', messageData);

  await setDoc(messageRef, messageData);

  // Get the latest user details for both users
  const senderRef = doc(db, 'users', senderId);
  const receiverRef = doc(db, 'users', receiverId);

  const [senderDoc, receiverDoc] = await Promise.all([
    getDoc(senderRef),
    getDoc(receiverRef),
  ]);

  // Prepare userDetails for chat document update
  const userDetails: Record<string, any> = {};

  if (senderDoc.exists()) {
    const senderData = senderDoc.data();
    const senderDetail: {
      name: string;
      avatarUrl?: string;
      profilePicture?: string;
    } = {
      name: senderData.name || 'Unknown User',
    };

    const avatarUrl = senderData.avatarUrl || senderData.profilePicture;
    const profilePicture = senderData.profilePicture || senderData.avatarUrl;

    if (avatarUrl) senderDetail.avatarUrl = avatarUrl;
    if (profilePicture) senderDetail.profilePicture = profilePicture;

    userDetails[senderId] = senderDetail;
  }

  if (receiverDoc.exists()) {
    const receiverData = receiverDoc.data();
    const receiverDetail: {
      name: string;
      avatarUrl?: string;
      profilePicture?: string;
    } = {
      name: receiverData.name || 'Unknown User',
    };

    const avatarUrl = receiverData.avatarUrl || receiverData.profilePicture;
    const profilePicture =
      receiverData.profilePicture || receiverData.avatarUrl;

    if (avatarUrl) receiverDetail.avatarUrl = avatarUrl;
    if (profilePicture) receiverDetail.profilePicture = profilePicture;

    userDetails[receiverId] = receiverDetail;
  }

  // Update lastMessage field and userDetails in chat doc
  await updateDoc(chatRef, {
    lastMessage: messageRef,
    lastMessageTime: timestamp,
    userDetails: userDetails,
  });

  // Update user chatRefs
  const user1Ref = doc(db, 'users', senderId, 'chats', chatId);
  const user2Ref = doc(db, 'users', receiverId, 'chats', chatId);

  await Promise.all([
    setDoc(
      user1Ref,
      {
        lastMessage: messageRef,
        lastMessageTime: timestamp,
        unreadCount: 0, // Sender's messages are always read by the sender
      },
      { merge: true }
    ),
    setDoc(
      user2Ref,
      {
        lastMessage: messageRef,
        lastMessageTime: timestamp,
        unreadCount: increment(1), // Increment unread count for receiver
      },
      { merge: true }
    ),
  ]);

  // Update lastUpdated for the sender
  await updateUserLastUpdated(senderId);
};

// Delete a single message (soft delete)
export const deleteMessage = async (
  chatId: string,
  messageId: string
) => {
  console.log('Sending delete request for message:', messageId, 'in chat:', chatId);
  try {
    const messageRef = doc(db, 'chats', chatId, 'messages', messageId);
    
    // Soft delete message (set isDeleted=true)
    // This updates the message document, so both sender and receiver
    // will see the updated state via their snapshot listeners.
    await updateDoc(messageRef, {
      isDeleted: true
    });
    console.log('Message marked as deleted successfully');

    const chatRef = doc(db, 'chats', chatId);
    const chatDoc = await getDoc(chatRef);
    const chatData = chatDoc.data();
    const lastMessageRef = chatData?.lastMessage;

    // If the deleted message is the last message, touch the chat to trigger listeners
    if (lastMessageRef && lastMessageRef.id === messageId) {
      const timestamp = serverTimestamp();
      await updateDoc(chatRef, { lastMessageTime: timestamp });
    }
  } catch (error) {
    console.error('Error deleting message:', error);
  }
};

// Send a message to a group chat
export const sendGroupMessage = async (
  chatId: string,
  senderId: string,
  members: string[],
  messageText: string,
  type: string = 'text',
  fileUrl: string = ''
) => {
  const timestamp = serverTimestamp();
  const chatRef = doc(db, 'chats', chatId);
  const messageRef = doc(collection(db, 'chats', chatId, 'messages'));

  const messageData: Message = {
    messageId: messageRef.id,
    senderId,
    text: messageText,
    timestamp,
    type,
    fileUrl,
    isSeen: false,
  };

  console.log('Group messageData', messageData);

  await setDoc(messageRef, messageData);

  // Update the chat room's last message
  await updateDoc(chatRef, {
    lastMessage: messageRef,
    lastMessageTime: timestamp,
  });

  // Update user chatRefs for all members
  const batch = writeBatch(db);

  members.forEach(memberId => {
    const userChatRef = doc(db, 'users', memberId, 'chats', chatId);
    batch.set(
      userChatRef,
      {
        lastMessage: messageRef,
        lastMessageTime: timestamp,
        unreadCount: memberId === senderId ? 0 : increment(1), // Sender doesn't get unread count
      },
      { merge: true }
    );
  });

  await batch.commit();

  // Update lastUpdated for the sender
  await updateUserLastUpdated(senderId);
};

// Create a new group chat
export const createGroupChat = async (
  creatorId: string,
  groupName: string,
  memberIds: string[],
  userDetails: Record<string, { name: string; profilePicture?: string }>,
  groupDescription?: string,
  groupPicture?: string
) => {
  try {
    // Include the creator in the members list
    const allMembers = [creatorId, ...memberIds.filter(id => id !== creatorId)];

    // Clean userDetails to remove any undefined values
    const cleanedUserDetails: Record<
      string,
      { name: string; profilePicture?: string }
    > = {};
    Object.entries(userDetails).forEach(([userId, userDetail]) => {
      const cleanedDetail: { name: string; profilePicture?: string } = {
        name: userDetail.name || 'Unknown User',
      };

      // Only include profilePicture if it exists and is not undefined
      if (
        userDetail.profilePicture &&
        userDetail.profilePicture.trim() !== ''
      ) {
        cleanedDetail.profilePicture = userDetail.profilePicture;
      }

      cleanedUserDetails[userId] = cleanedDetail;
    });

    const groupData = {
      type: 'group',
      name: groupName,
      description: groupDescription || '',
      groupPicture: groupPicture || null,
      members: allMembers,
      admins: [creatorId], // Creator starts as admin
      createdBy: creatorId,
      createdAt: serverTimestamp(),
      lastMessageTime: serverTimestamp(),
      userDetails: cleanedUserDetails, // Store cleaned user details for the group
    };

    // Create the chat room
    const chatsRef = collection(db, 'chats');
    const docRef = await addDoc(chatsRef, groupData);

    // Create chatRefs for all members
    const batch = writeBatch(db);

    allMembers.forEach(memberId => {
      const userChatRef = doc(db, 'users', memberId, 'chats', docRef.id);
      batch.set(userChatRef, {
        chat: docRef,
        lastMessageTime: serverTimestamp(),
        unreadCount: 0,
        pinned: false,
      });
    });

    await batch.commit();

    console.log('Group chat created successfully with ID:', docRef.id);
    return { success: true, chatRoomId: docRef.id };
  } catch (error) {
    console.error('Error creating group chat:', error);
    throw error;
  }
};

// Add members to a group chat
export const addMembersToGroup = async (
  chatRoomId: string,
  newMemberIds: string[],
  newUserDetails: Record<string, { name: string; profilePicture?: string }>
) => {
  try {
    console.log('addMembersToGroup called with:', {
      chatRoomId,
      newMemberIds,
      newUserDetails,
    });

    // Validate inputs
    if (!chatRoomId || !chatRoomId.trim()) {
      throw new Error('Invalid chat room ID');
    }

    if (!newMemberIds || newMemberIds.length === 0) {
      throw new Error('No new members to add');
    }

    // Check for invalid member IDs
    const invalidMemberIds = newMemberIds.filter(id => !id || !id.trim());
    if (invalidMemberIds.length > 0) {
      throw new Error(`Invalid member IDs found: ${invalidMemberIds}`);
    }

    const chatRef = doc(db, 'chats', chatRoomId);

    // Get current data
    const roomSnapshot = await getDoc(chatRef);
    if (!roomSnapshot.exists()) {
      throw new Error('Group chat not found');
    }

    const currentData = roomSnapshot.data();
    const currentMembers = currentData.members || [];
    const currentUserDetails = currentData.userDetails || {};

    console.log('Current group data:', { currentMembers, currentUserDetails });

    // Merge members and user details
    const updatedMembers = [...new Set([...currentMembers, ...newMemberIds])];

    // Clean newUserDetails to remove any undefined values
    const cleanedNewUserDetails: Record<
      string,
      { name: string; profilePicture?: string }
    > = {};
    Object.entries(newUserDetails).forEach(([userId, userDetail]) => {
      const cleanedDetail: { name: string; profilePicture?: string } = {
        name: userDetail.name || 'Unknown User',
      };

      // Only include profilePicture if it exists and is not undefined
      if (
        userDetail.profilePicture &&
        userDetail.profilePicture.trim() !== ''
      ) {
        cleanedDetail.profilePicture = userDetail.profilePicture;
      }

      cleanedNewUserDetails[userId] = cleanedDetail;
    });

    const updatedUserDetails = {
      ...currentUserDetails,
      ...cleanedNewUserDetails,
    };

    console.log('About to update group with:', {
      updatedMembers,
      updatedUserDetails,
      chatRoomId,
    });

    await updateDoc(chatRef, {
      members: updatedMembers,
      userDetails: updatedUserDetails,
      lastMessageTime: serverTimestamp(),
    });

    console.log('Group document updated successfully');

    // Verify that user documents exist before creating chat refs
    const userCheckPromises = newMemberIds.map(async memberId => {
      if (!currentMembers.includes(memberId)) {
        const userRef = doc(db, 'users', memberId);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          console.warn(
            `User document does not exist for ID: ${memberId}, creating basic user document`
          );
          // Create a basic user document to prevent reference errors
          const userDetail = cleanedNewUserDetails[memberId] || {
            name: 'Unknown User',
          };
          await setDoc(userRef, {
            id: memberId,
            name: userDetail.name,
            profilePicture: userDetail.profilePicture || '',
            createdAt: serverTimestamp(),
            lastUpdated: serverTimestamp(),
          });
          return { memberId, exists: false, created: true };
        }
        return { memberId, exists: true };
      }
      return { memberId, exists: true, alreadyMember: true };
    });

    const userCheckResults = await Promise.all(userCheckPromises);
    console.log('User existence check results:', userCheckResults);

    // Create chatRefs for new members
    const batch = writeBatch(db);

    newMemberIds.forEach(memberId => {
      if (!currentMembers.includes(memberId)) {
        console.log(`Adding chat ref for member: ${memberId}`);
        const userChatRef = doc(db, 'users', memberId, 'chats', chatRoomId);
        batch.set(userChatRef, {
          chat: chatRef,
          lastMessageTime: serverTimestamp(),
          unreadCount: 0,
          pinned: false,
        });
      } else {
        console.log(`Member ${memberId} already exists, skipping`);
      }
    });

    console.log('About to commit batch operations');
    await batch.commit();
    console.log('Batch operations committed successfully');

    console.log('Members added to group successfully');
    return { success: true };
  } catch (error) {
    console.error('Error adding members to group:', error);
    console.error('Error details:', {
      name: (error as any)?.name,
      message: (error as any)?.message,
      code: (error as any)?.code,
      stack: (error as any)?.stack,
    });
    throw error;
  }
};

// Remove members from a group chat
export const removeMembersFromGroup = async (
  chatRoomId: string,
  memberIdsToRemove: string[],
  currentUserId: string
) => {
  try {
    console.log('removeMembersFromGroup called with:', {
      chatRoomId,
      memberIdsToRemove,
      currentUserId,
    });

    // Validate inputs
    if (!chatRoomId || !chatRoomId.trim()) {
      throw new Error('Invalid chat room ID');
    }

    if (!memberIdsToRemove || memberIdsToRemove.length === 0) {
      throw new Error('No members to remove');
    }

    const chatRef = doc(db, 'chats', chatRoomId);

    // Get current data
    const roomSnapshot = await getDoc(chatRef);
    if (!roomSnapshot.exists()) {
      throw new Error('Group chat not found');
    }

    const currentData = roomSnapshot.data();
    const currentMembers = currentData.members || [];
    const currentAdmins = currentData.admins || [];
    const currentUserDetails = currentData.userDetails || {};

    // Check if current user is admin
    if (!currentAdmins.includes(currentUserId)) {
      throw new Error('Only admins can remove members from the group');
    }

    // Prevent removing all admins
    const remainingAdmins = currentAdmins.filter(
      (adminId: string) => !memberIdsToRemove.includes(adminId)
    );
    if (remainingAdmins.length === 0) {
      throw new Error('Cannot remove all admins from the group');
    }

    // Update members list
    const updatedMembers = currentMembers.filter(
      (memberId: string) => !memberIdsToRemove.includes(memberId)
    );
    const updatedAdmins = currentAdmins.filter(
      (adminId: string) => !memberIdsToRemove.includes(adminId)
    );

    // Update userDetails (remove user details for removed members)
    const updatedUserDetails = { ...currentUserDetails };
    memberIdsToRemove.forEach(memberId => {
      delete updatedUserDetails[memberId];
    });

    console.log('About to update group with:', {
      updatedMembers,
      updatedAdmins,
      updatedUserDetails,
      chatRoomId,
    });

    await updateDoc(chatRef, {
      members: updatedMembers,
      admins: updatedAdmins,
      userDetails: updatedUserDetails,
      lastMessageTime: serverTimestamp(),
    });

    console.log('Group document updated successfully');

    // Remove chatRefs for removed members
    const batch = writeBatch(db);

    memberIdsToRemove.forEach(memberId => {
      console.log(`Removing chat ref for member: ${memberId}`);
      const userChatRef = doc(db, 'users', memberId, 'chats', chatRoomId);
      batch.delete(userChatRef);
    });

    console.log('About to commit batch operations for removal');
    await batch.commit();
    console.log('Batch operations committed successfully');

    console.log('Members removed from group successfully');
    return { success: true };
  } catch (error) {
    console.error('Error removing members from group:', error);
    console.error('Error details:', {
      name: (error as any)?.name,
      message: (error as any)?.message,
      code: (error as any)?.code,
      stack: (error as any)?.stack,
    });
    throw error;
  }
};

// Mark all unseen messages as seen for the current user
export const markUnseenMessagesAsSeen = async (
  chatId: string,
  userId: string
) => {
  const snapshot = await getDocs(
    query(
      collection(db, 'chats', chatId, 'messages'),
      where('isSeen', '==', false),
      where('senderId', '!=', userId)
    )
  );

  const batch = writeBatch(db);
  snapshot.forEach(doc => batch.update(doc.ref, { isSeen: true }));
  await batch.commit();

  // Reset unreadCount for this user
  await updateDoc(doc(db, 'users', userId, 'chats', chatId), {
    unreadCount: 0,
  });
};

// Soft-delete a chat for a single user (clear history) by setting a clearedAt timestamp
export const clearChatForUser = async (chatId: string, userId: string) => {
  if (!chatId || !userId) return;
  try {
    const timestamp = serverTimestamp();
    const userChatRef = doc(db, 'users', userId, 'chats', chatId);

    await updateDoc(userChatRef, {
      clearedAt: timestamp,
      lastMessage: deleteField(),
      lastMessageTime: timestamp,
    });
  } catch (error) {
    console.error('Error clearing chat for user:', error);
    throw error;
  }
};

export const deleteChatForUser = clearChatForUser;

// React hook to listen to user chatRefs
export const useChatList = (currentUserId: string) => {
  const [chatList, setChatList] = useState<UserChatRef[]>([]);

  useEffect(() => {
    if (!currentUserId) return;

    const unsubscribe = onSnapshot(
      query(
        collection(db, 'users', currentUserId, 'chats'),
        orderBy('lastMessageTime', 'desc') // FIX: order by timestamp, not reference
      ),
      async snapshot => {
        // For each chatRef, resolve lastMessage and receiver details
        const chats = await Promise.all(
          snapshot.docs.map(async doc => {
            const data = doc.data() as UserChatRef;
            let lastMessageData = null;

            if (data.lastMessage) {
              try {
                const msgSnap = await getDoc(data.lastMessage);
                lastMessageData = msgSnap.exists() ? msgSnap.data() : null;
                console.log(
                  `Chat ${doc.id} - Last message data:`,
                  lastMessageData
                );
              } catch (error) {
                console.error('Error fetching last message:', error);
              }
            }

            let receiverData = null;
            if (data.receiver) {
              try {
                const receiverSnap = await getDoc(data.receiver);
                receiverData = receiverSnap.exists()
                  ? receiverSnap.data()
                  : null;
              } catch (error) {
                console.error('Error fetching receiver data:', error);
              }
            }

            return {
              ...data,
              lastMessageData,
              receiverData,
            } as UserChatRef;
          })
        );

        setChatList(chats);
      }
    );

    return () => unsubscribe();
  }, [currentUserId]);

  return chatList;
};

// Listen for messages in a chat
export const listenForMessages = (
  chatId: string,
  callback: (messages: Message[]) => void
) => {
  return onSnapshot(
    query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('timestamp', 'asc')
    ),
    snapshot => {
      // Process messages in batches to prevent UI blocking
      setTimeout(() => {
        const messages = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            messageId: doc.id,
            ...data,
          } as Message;
        });

        callback(messages);
      }, 0);
    }
  );
};

// Setup online presence functionality
export const setupPresence = (userId: string) => {
  const userDocRef = doc(db, 'users', userId);

  // Set the user as online when this function is called
  updateDoc(userDocRef, {
    isOnline: true,
    lastSeen: serverTimestamp(),
  }).catch(error => console.error('Error updating presence:', error));

  // Return a cleanup function to mark user as offline
  return () => {
    updateDoc(userDocRef, {
      isOnline: false,
      lastSeen: serverTimestamp(),
    }).catch(error => console.error('Error updating offline status:', error));
  };
};

// Get a specific chat room by ID
export const getChatRoomById = async (roomId: string) => {
  try {
    const roomRef = doc(db, 'chats', roomId);
    const roomSnapshot = await getDoc(roomRef);

    if (!roomSnapshot.exists()) {
      console.log(`Chat room ${roomId} not found`);
      return null;
    }

    const roomData = roomSnapshot.data();
    console.log(`Retrieved chat room ${roomId}:`, roomData);

    return {
      id: roomId,
      participants: roomData.members || [],
      lastMessage: roomData.lastMessage || null,
      updatedAt: roomData.lastMessageTime,
      createdAt: roomData.createdAt,
      userDetails: roomData.userDetails || {},
    };
  } catch (error) {
    console.error('Error getting chat room by ID:', error);
    return null;
  }
};

// Helper function to fix FirebaseChat imports and resolve type issues
// First, let's create a function to get user chats from Firestore directly
// This will help us manage the migration without changing too many components at once
// Get all chat rooms for a user
export async function getUserChatsFromFirestore(userId: string) {
  try {
    console.log(`Getting chats for user ID: ${userId}`);
    // Query the chats collection where the user is a member
    const chatsQuery = query(
      collection(db, 'chats'),
      where('members', 'array-contains', userId)
    );

    const chatsSnapshot = await getDocs(chatsQuery);

    if (chatsSnapshot.empty) {
      console.log('No chats found for user');
      return [];
    }

    // Convert the Firestore documents to our ChatRoom format
    const chatRooms = await Promise.all(
      chatsSnapshot.docs.map(async docSnapshot => {
        const chatData = docSnapshot.data();
        const chatId = docSnapshot.id;

        // Skip chats that this user has deleted (LEGACY)
        if (
          Array.isArray(chatData.deletedFor) &&
          chatData.deletedFor.includes(userId)
        ) {
          return null;
        }

        // Fetch user-specific chat data (unreadCount, clearedAt, etc.)
        let userChatData: any = {};
        try {
          const userChatDoc = await getDoc(doc(db, 'users', userId, 'chats', chatId));
          if (userChatDoc.exists()) {
            userChatData = userChatDoc.data();
          }
        } catch (e) {
          console.error(`Error fetching user chat data for ${chatId}`, e);
        }

        // Ensure userDetails exists and is properly structured
        const userDetails = chatData.userDetails || {};

        // Fetch the actual lastMessage data
        let lastMessageData: any = null;
        let lastMessageTime = chatData.lastMessageTime || chatData.createdAt;

        // Check if we should show the last message based on clearedAt
        const clearedAt = userChatData.clearedAt;
        let shouldShowLastMessage = true;

        if (chatData.lastMessage) {
           // If lastMessage is a ref, fetch it
           if (typeof chatData.lastMessage.path !== 'undefined') {
              try {
                const msgSnap = await getDoc(chatData.lastMessage);
                if (msgSnap.exists()) {
                  lastMessageData = msgSnap.data();
                }
              } catch (error) {
                console.error(`Error fetching last message for chat ${chatId}:`, error);
              }
           } else {
              // It might be stored as an object or we use the cached one in users/chats
              // But currently sendGroupMessage updates chats/{id} with lastMessage: ref
           }
        }

        // If we have a last message timestamp, check if it's before clearedAt
        if (clearedAt && lastMessageData?.timestamp) {
           const clearedTime = clearedAt instanceof Timestamp ? clearedAt.toMillis() : 0;
           const msgTime = lastMessageData.timestamp instanceof Timestamp ? lastMessageData.timestamp.toMillis() : 0;
           if (msgTime <= clearedTime) {
             shouldShowLastMessage = false;
             lastMessageData = null; // Clear it for the UI
           }
        } else if (clearedAt && lastMessageTime) {
           const clearedTime = clearedAt instanceof Timestamp ? clearedAt.toMillis() : 0;
           const lastMsgTime = lastMessageTime instanceof Timestamp ? lastMessageTime.toMillis() : 0;
           if (lastMsgTime <= clearedTime) {
             shouldShowLastMessage = false;
             // If we don't have message data but have time, we can't show text anyway,
             // but we should ensure we don't show "old" time if possible, or maybe just recent time is fine?
           }
        }

        const lastMessageIsDeleted = Boolean(lastMessageData?.isDeleted);
        const lastMessageText = lastMessageIsDeleted
          ? ''
          : lastMessageData?.text || '';

        return {
          id: chatId,
          type: chatData.type || 'individual',
          name: chatData.name,
          groupPicture: chatData.groupPicture,
          description: chatData.description,
          participants: chatData.members || [],
          unreadCount: userChatData.unreadCount || 0, // Add unreadCount
          lastMessage: shouldShowLastMessage ? {
            text: lastMessageText,
            senderId: lastMessageData?.senderId || '',
            createdAt: lastMessageData?.timestamp || lastMessageTime || null,
            isDeleted: lastMessageIsDeleted,
          } : null, // Set to null if cleared
          updatedAt: lastMessageTime,
          createdAt: chatData.createdAt,
          userDetails: userDetails,
        };
      })
    );

    const filteredRooms = chatRooms.filter(Boolean) as any[];
    return filteredRooms;
  } catch (error) {
    console.error('Error getting user chats:', error);
    return [];
  }
}

// Chat filter types
export type ChatFilterType = 'all' | 'personal' | 'group';

// Filter and group chats by type
export const getFilteredChats = (
  chatRooms: any[],
  filterType: ChatFilterType
) => {
  switch (filterType) {
    case 'personal':
      return chatRooms.filter(
        chat =>
          chat.type === 'individual' ||
          (!chat.type && chat.participants.length === 2) // fallback for chats without type field
      );
    case 'group':
      return chatRooms.filter(
        chat =>
          chat.type === 'group' || (chat.name && chat.participants.length > 2) // fallback for group chats without type field
      );
    case 'all':
    default:
      return chatRooms; // return all chats
  }
};

// Get user chats filtered by type
export const getUserChatsByType = async (
  userId: string,
  filterType: ChatFilterType = 'all'
) => {
  try {
    const allChats = await getUserChatsFromFirestore(userId);
    const filteredChats = getFilteredChats(allChats, filterType);

    console.log(
      `Retrieved ${filteredChats.length} ${filterType} chats out of ${allChats.length} total chats for user ${userId}`
    );
    return filteredChats;
  } catch (error) {
    console.error(`Error getting ${filterType} chats for user:`, error);
    return [];
  }
};

// Group chats by type for easier management
export const groupChatsByType = (chatRooms: any[]) => {
  const groupedChats = {
    personal: [] as any[],
    group: [] as any[],
    all: chatRooms,
  };

  chatRooms.forEach(chat => {
    if (chat.type === 'group' || (chat.name && chat.participants.length > 2)) {
      groupedChats.group.push(chat);
    } else if (chat.type === 'individual' || chat.participants.length === 2) {
      groupedChats.personal.push(chat);
    }
  });

  return groupedChats;
};

// React hook for filtered chats with real-time updates
export const useFilteredChatList = (
  currentUserId: string,
  filterType: ChatFilterType = 'all'
) => {
  const [chatList, setChatList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUserId) {
      setChatList([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribe = onSnapshot(
      query(
        collection(db, 'users', currentUserId, 'chats'),
        orderBy('lastMessageTime', 'desc')
      ),
      async snapshot => {
        try {
          // Get all chats with their details
          const chats = await Promise.all(
            snapshot.docs.map(async doc => {
              const data = doc.data() as UserChatRef;
              let lastMessageData = null;
              let chatRoomData = null;

              // Fetch last message data
              if (data.lastMessage) {
                try {
                  const msgSnap = await getDoc(data.lastMessage);
                  lastMessageData = msgSnap.exists() ? msgSnap.data() : null;
                } catch (error) {
                  console.error('Error fetching last message:', error);
                }
              }

              // Fetch chat room data to get type and other details
              if (data.chat) {
                try {
                  const chatSnap = await getDoc(data.chat);
                  chatRoomData = chatSnap.exists() ? chatSnap.data() : null;
                } catch (error) {
                  console.error('Error fetching chat room data:', error);
                }
              }

              // Skip chats deleted for this user
              if (
                Array.isArray(chatRoomData?.deletedFor) &&
                chatRoomData.deletedFor.includes(currentUserId)
              ) {
                return null;
              }

              let receiverData = null;
              if (data.receiver) {
                try {
                  const receiverSnap = await getDoc(data.receiver);
                  receiverData = receiverSnap.exists()
                    ? receiverSnap.data()
                    : null;
                } catch (error) {
                  console.error('Error fetching receiver data:', error);
                }
              }

              // Determine chat type with improved logic
              const isGroup =
                chatRoomData?.type === 'group' ||
                chatRoomData?.isGroup === true ||
                (chatRoomData?.members && chatRoomData.members.length > 2) ||
                chatRoomData?.name || // Group chats typically have names
                chatRoomData?.groupPicture; // Group chats may have group pictures

              // For better debugging
              console.log(`Chat ${doc.id} type detection:`, {
                type: chatRoomData?.type,
                isGroup: chatRoomData?.isGroup,
                memberCount: chatRoomData?.members?.length,
                hasName: !!chatRoomData?.name,
                hasGroupPicture: !!chatRoomData?.groupPicture,
                finalIsGroup: isGroup,
              });

              const lastMessageIsDeleted = Boolean(lastMessageData?.isDeleted);
              const lastMessageText = lastMessageIsDeleted
                ? ''
                : lastMessageData?.text || '';

              const chatDetails = {
                id: doc.id,
                type: isGroup ? 'group' : 'individual',
                name: chatRoomData?.name || null,
                groupPicture: chatRoomData?.groupPicture || null,
                description: chatRoomData?.description || null,
                participants: chatRoomData?.members || [],
                lastMessage: lastMessageData
                  ? {
                      text: lastMessageText,
                      senderId: lastMessageData.senderId || '',
                      createdAt: lastMessageData.timestamp || null,
                      isDeleted: lastMessageIsDeleted,
                    }
                  : null,
                updatedAt: (data as any).lastMessageTime || null,
                userDetails:
                  chatRoomData?.userDetails || data.userDetails || {},
                unreadCount: data.unreadCount || 0,
                pinned: data.pinned || false,
                receiverData,
                lastMessageData,
                chat: data.chat,
                receiver: data.receiver,
              };

              return chatDetails;
            })
          );

          const cleanedChats = chats.filter(Boolean) as any[];

          // Filter chats based on the selected type
          const filteredChats = getFilteredChats(cleanedChats, filterType);
          setChatList(filteredChats);
          setLoading(false);
        } catch (error) {
          console.error('Error processing chat list:', error);
          setChatList([]);
          setLoading(false);
        }
      }
    );

    return () => unsubscribe();
  }, [currentUserId, filterType]);

  return { chatList, loading };
};

// Utility function to migrate existing chats and add type fields
export const migrateChatTypes = async () => {
  try {
    console.log('Starting chat type migration...');

    const chatsRef = collection(db, 'chats');
    const allChatsSnapshot = await getDocs(chatsRef);

    const batch = writeBatch(db);
    let migrationCount = 0;

    allChatsSnapshot.docs.forEach(doc => {
      const data = doc.data();

      // Skip if already has type
      if (data.type) {
        return;
      }

      // Determine type based on existing data
      let chatType = 'individual';

      if (
        data.isGroup === true ||
        (data.members && data.members.length > 2) ||
        data.name ||
        data.groupPicture ||
        data.admins
      ) {
        chatType = 'group';
      }

      // Add type field to the chat
      batch.update(doc.ref, { type: chatType });
      migrationCount++;

      console.log(`Migrating chat ${doc.id} to type: ${chatType}`);
    });

    if (migrationCount > 0) {
      await batch.commit();
      console.log(
        `Successfully migrated ${migrationCount} chats with type fields`
      );
    } else {
      console.log('No chats needed migration');
    }

    return { success: true, migratedCount: migrationCount };
  } catch (error) {
    console.error('Error during chat migration:', error);
    throw error;
  }
};

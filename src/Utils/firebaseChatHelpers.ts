import firestore from '@react-native-firebase/firestore';
import type { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import database from '@react-native-firebase/database';
import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { END_POINTS } from './constants';
import { apiServices } from '../Adapter/Axios/axiosService';
import { store } from '../Adapter/Redux/Store/Store';
import { ErrorMethods } from './ErrorHandler';

// --- Types ---
export interface UserDetails {
  name: string;
  avatarUrl?: string;
  [key: string]: any;
}

export interface UserChatRef {
  chat: FirebaseFirestoreTypes.DocumentReference;
  receiver: FirebaseFirestoreTypes.DocumentReference;
  userDetails: UserDetails;
  lastMessage?: FirebaseFirestoreTypes.DocumentReference;
  unreadCount?: number;
  pinned?: boolean;
  lastMessageData?: any;
  receiverData?: any;
}

export interface Message {
  messageId: string;
  senderId: string;
  text: string;
  timestamp: any;
  type: string;
  fileUrl?: string;
  isSeen: boolean;
  isDeleted?: boolean;
}

// --- Helpers ---

// Update or add the user's FCM token in Firestore
export const updateUserFcmToken = async (userId: string, fcmToken: string) => {
  if (!userId || !fcmToken) return;
  await firestore().collection('users').doc(userId).set(
    { fcmToken },
    { merge: true }
  );
};

// Set the user's active chat room in Firestore (called when entering a chat)
export const setUserActiveChatRoom = async (userId: string, chatId: string) => {
  if (!userId || !chatId) return;
  await firestore().collection('users').doc(userId).set(
    { activeChatId: chatId },
    { merge: true }
  );
};

// Clear the user's active chat room in Firestore (called when leaving a chat)
export const clearUserActiveChatRoom = async (userId: string) => {
  if (!userId) return;
  await firestore().collection('users').doc(userId).set(
    { activeChatId: '' },
    { merge: true }
  );
};

// Ensure a user exists in Firestore, create if not, and update FCM token if provided
export const ensureUserExists = async (userId: string, userInfo: any, fcmToken?: string) => {
  const userRef = firestore().collection('users').doc(userId);
  const userSnap = await userRef.get();
  if (!userSnap.exists()) {
    await userRef.set(
      { ...userInfo, fcmToken: fcmToken || '' },
      { merge: true }
    );
  } else if (fcmToken) {
    await userRef.set({ fcmToken }, { merge: true });
  }
};

// Get or create a chatId for two users, and ensure user chat refs are set
export const getOrCreateChatId = async (
  userId1: string,
  userId2: string,
  userInfo: Record<string, any>,
  fcmToken?: string
): Promise<string> => {
  console.log(userId1, userId2, userInfo)
  // Ensure both users exist in Firestore
  await Promise.all([
    ensureUserExists(userId1, userInfo[userId1], fcmToken),
    ensureUserExists(userId2, userInfo[userId2], ''),
  ]);
  // Sort user IDs to ensure unique chat for any pair
  const members = [userId1, userId2].sort();
  const chatsCol = firestore().collection('chats');
  const chatQuery = await chatsCol.where('members', '==', members).get();
  let chatId: string;
  let chatRef: FirebaseFirestoreTypes.DocumentReference;
  if (!chatQuery.empty) {
    chatId = chatQuery.docs[0].id;
    chatRef = chatsCol.doc(chatId);
  } else {
    const chatDoc = await chatsCol.add({
      members,
      isGroup: false,
      createdAt: firestore.FieldValue.serverTimestamp(),
    });
    chatId = chatDoc.id;
    chatRef = chatDoc;
  }
  // Set user chat refs for both users
  const user1Ref = firestore().collection('users').doc(userId1);
  const user2Ref = firestore().collection('users').doc(userId2);
  await Promise.all([
    user1Ref.collection('chats').doc(chatId).set({
      chat: chatRef,
      receiver: user2Ref,
      unreadCount: 0,
      pinned: false,
    }, { merge: true }),
    user2Ref.collection('chats').doc(chatId).set({
      chat: chatRef,
      receiver: user1Ref,
      unreadCount: 0,
      pinned: false,
    }, { merge: true }),
  ]);
  return chatId;
};

// Update lastUpdated for a user
export const updateUserLastUpdated = async (userId: string) => {
  if (!userId) return;
  const now = new Date();
  // Format: 8 July 2025 at 16:23:47 UTC+5:30
  const formatted = now.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZoneName: 'short'
  }).replace(',', ' at');
  await firestore().collection('users').doc(userId).set(
    { lastUpdated: formatted },
    { merge: true }
  );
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
  // console.log('sendmessage', chatId, senderId, receiverId, messageText, type, fileUrl)
  const timestamp = firestore.FieldValue.serverTimestamp();
  const chatRef = firestore().collection('chats').doc(chatId);
  const messageRef = chatRef.collection('messages').doc();
  const messageData: Message = {
    messageId: messageRef.id,
    senderId,
    text: messageText,
    timestamp,
    type,
    fileUrl,
    isSeen: false,
    isDeleted: false,
  };
  console.log(messageData)
  await messageRef.set(messageData);
  // Update lastMessage and lastMessageTime in chat doc
  await chatRef.set({
    lastMessage: messageRef,
    lastMessageTime: timestamp,
  }, { merge: true });
  // Update user chatRefs with lastMessageTime
  const user1Ref = firestore().collection('users').doc(senderId);
  const user2Ref = firestore().collection('users').doc(receiverId);


  await Promise.all([
    user1Ref.collection('chats').doc(chatId).set({
      lastMessage: messageRef,
      lastMessageTime: timestamp,
      unreadCount: 0,
    }, { merge: true }),
    user2Ref.collection('chats').doc(chatId).set({
      lastMessage: messageRef,
      lastMessageTime: timestamp,
      unreadCount: firestore.FieldValue.increment(1),
    }, { merge: true }),
  ]);
  // Update lastUpdated for the sender
  await updateUserLastUpdated(senderId);

  // Check if receiver is currently in the same chat room — skip notification if so
  const receiverDoc = await firestore().collection('users').doc(receiverId).get();
  const receiverActiveChatId = receiverDoc.data()?.activeChatId;
  if (receiverActiveChatId === chatId) {
    console.log('Receiver is in same chat room, skipping notification');
    return;
  }

  await messageNotificationSend({
    member: [receiverId],
    message: messageText
  })
};

// Mark all unseen messages as seen for the current user
export const markUnseenMessagesAsSeen = async (chatId: string, userId: string) => {
  const snapshot = await firestore()
    .collection('chats')
    .doc(chatId)
    .collection('messages')
    .where('isSeen', '==', false)
    .where('senderId', '!=', userId)
    .get();
  const batch = firestore().batch();
  snapshot.forEach((doc) => batch.update(doc.ref, { isSeen: true }));
  await batch.commit();
  // Reset unreadCount for this user
  await firestore().collection('users').doc(userId).collection('chats').doc(chatId).set({
    unreadCount: 0,
  }, { merge: true });
};

// React hook to listen to user chatRefs
export const useChatList = (currentUserId: string) => {
  const [chatList, setChatList] = useState<UserChatRef[] | null>(null); // <-- null means loading
  useEffect(() => {
    if (!currentUserId) return;
    const unsubscribe = firestore()
      .collection('users')
      .doc(currentUserId)
      .collection('chats')
      .orderBy('lastMessageTime', 'desc')
      .onSnapshot(async (snapshot) => {
        if (snapshot.empty) {
          setChatList([]);
          return;
        }
        // For each chatRef, resolve lastMessage and receiver details
        const chats: UserChatRef[] = await Promise.all(snapshot.docs.map(async (doc) => {

          const data = doc.data() as UserChatRef

          let lastMessageData = null;
          if (data.lastMessage) {
            const msgSnap = await data.lastMessage.get();
            lastMessageData = msgSnap.exists() ? msgSnap.data() : null;
          }
          let receiverData = null;
          let groupData = null;
          let isGroup = false;

          if (data.receiver) {
            const receiverSnap = await data.receiver.get();
            receiverData = receiverSnap.exists() ? receiverSnap.data() : null;
          } else {

            const chat = await data.chat.get();
            groupData = chat.exists() ? chat.data() : null;
            if (groupData?.type == 'group') {
              isGroup = true
            }
          }
          return {
            ...data,
            lastMessageData,
            receiverData,
            isGroup,
            groupData
          };
        }));
        setChatList(chats);
      });
    return () => unsubscribe();
  }, [currentUserId]);
  return chatList;
};

// Setup presence in RTDB and Firestore
export const setupPresence = (userId: string) => {
  const userStatusDatabaseRef = database().ref(`/status/${userId}`);
  const userDocRef = firestore().collection('users').doc(userId);
  database().ref('.info/connected').on('value', async (snapshot) => {
    if (snapshot.val() === false) return;
    await userStatusDatabaseRef.onDisconnect().set({
      state: 'offline',
      lastChanged: database.ServerValue.TIMESTAMP,
    });
    userStatusDatabaseRef.set({
      state: 'online',
      lastChanged: database.ServerValue.TIMESTAMP,
    });
    userDocRef.update({
      isOnline: true,
      lastSeen: firestore.FieldValue.serverTimestamp(),
    });
  });
};

// Send a message to a group chat (Mobile App Compatible)
export const sendGroupMessage = async (
  chatId: string,
  senderId: string,
  members: string[],
  messageText: string,
  type: string = 'text',
  fileUrl: string = ''
) => {
  const timestamp = firestore.FieldValue.serverTimestamp();
  const chatRef = firestore().collection('chats').doc(chatId);
  const messageRef = chatRef.collection('messages').doc();

  const messageData = {
    messageId: messageRef.id,
    senderId,
    text: messageText,
    timestamp,
    type,
    fileUrl,
    isSeen: false,
    isDeleted: false,
  };


  // Add the message to the messages subcollection
  await messageRef.set(messageData);

  // Update the chat room's last message
  await chatRef.update({
    lastMessage: messageRef,
    lastMessageTime: timestamp,
  });

  // Update user chatRefs for all members using batch
  const batch = firestore().batch();

  members.forEach(memberId => {
    const userChatRef = firestore().collection('users').doc(memberId).collection('chats').doc(chatId);
    batch.update(userChatRef, {
      lastMessage: messageRef,
      lastMessageTime: timestamp,
      unreadCount: memberId === senderId ? 0 : firestore.FieldValue.increment(1), // Sender doesn't get unread count
    });
  });

  await batch.commit();

  // Update lastUpdated for the sender (if you have this function)
  await updateUserLastUpdated(senderId);
  const memberList = members?.filter(item => item !== senderId);

  // Filter out members who are currently in the same chat room
  const membersToNotify: string[] = [];
  for (const memberId of memberList) {
    const memberDoc = await firestore().collection('users').doc(memberId).get();
    const memberActiveChatId = memberDoc.data()?.activeChatId;
    if (memberActiveChatId !== chatId) {
      membersToNotify.push(memberId);
    }
  }

  if (membersToNotify.length > 0) {
    await messageNotificationSend({
      member: membersToNotify,
      message: messageText
    })
  }
};

function getAccessToken(): any {
  const state = store.getState();
  return state.AuthSlice.TOKEN;
}


export const messageNotificationSend = async (
  body: {
    member: string[]
    message: string
  }
): Promise<any> => {
  try {
    const res = await apiServices.postCall(
      END_POINTS.SEND_NOTIFICATION,
      body,
      {},
      {
        Authorization: `Bearer ${getAccessToken()}`,
      }
    );

    return res;
  } catch (error: any) {
    ErrorMethods.errorHandler(error);
    console.error('Schedule accept or reject failed', error);

  }
};

// Delete a message (soft delete)
export const deleteMessage = async (chatId: string, messageId: string) => {
  console.log('deleteMessage', chatId, messageId);
  if (!chatId || !messageId) return;
  try {
    const chatRef = firestore().collection('chats').doc(chatId);
    const messageRef = chatRef.collection('messages').doc(messageId);

    // Soft delete the message
    await messageRef.update({
      isDeleted: true
    });

    // Check if this was the last message in the chat
    const chatDoc = await chatRef.get();
    const chatData = chatDoc.data();
    const lastMessageRef = chatData?.lastMessage;

    // If the deleted message is the last message, touch the chat to trigger listeners
    if (lastMessageRef && lastMessageRef.id === messageId) {
      const timestamp = firestore.FieldValue.serverTimestamp();
      // Update chat doc to trigger any listeners
      await chatRef.update({ lastMessageTime: timestamp });

      // Update all participant chat refs to trigger chat list refresh
      const members = chatData?.members || [];
      if (members.length > 0) {
        await Promise.all(
          members.map((memberId: string) =>
            firestore()
              .collection('users')
              .doc(memberId)
              .collection('chats')
              .doc(chatId)
              .update({ lastMessageTime: timestamp })
          )
        );
      }
    }
  } catch (error) {
    console.error('Error deleting message:', error);
    ErrorMethods.errorHandler(error);
  }
};

// Clear chat for a specific user only (sets clearedAt timestamp, does not delete messages)
export const clearChatForUser = async (chatId: string, userId: string) => {
  if (!chatId || !userId) return;
  try {
    const timestamp = firestore.FieldValue.serverTimestamp();
    // Set clearedAt on just this user's chat ref
    await firestore()
      .collection('users')
      .doc(userId)
      .collection('chats')
      .doc(chatId)
      .update({
        clearedAt: timestamp,
        lastMessage: firestore.FieldValue.delete(),
        lastMessageTime: timestamp,
      });
  } catch (error) {
    console.error('Error clearing chat for user:', error);
    ErrorMethods.errorHandler(error);
  }
};

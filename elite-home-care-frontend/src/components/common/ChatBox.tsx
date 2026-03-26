import React, { useEffect, useMemo, useRef, useState } from 'react';
import { doc, getDoc, onSnapshot, Timestamp, updateDoc } from 'firebase/firestore';
import { IoMdAdd } from 'react-icons/io';
import { IoCheckmarkDone } from 'react-icons/io5';
import { RiDeleteBinLine, RiSendPlaneFill } from 'react-icons/ri';
import { useInView } from 'react-intersection-observer';
import { ENDPOINTS, getApiUrl } from '../../config/api';
import { db } from '../../config/firebase';
import {
  deleteChatForUser,
  deleteMessage,
  listenForMessages,
  markUnseenMessagesAsSeen,
  sendGroupMessage,
  sendMessage,
  updateUserFcmToken,
} from '../../services/firebaseChatService';
import useAuthStore from '../../stores/useAuthStore';
import '../../styles/ChatBox.css';
import { ImagePath } from '../../theme/ImagePath';
import { post } from '../../utils/apiUtils';
import GroupInfoModal from '../GroupInfoModal';

// Helper function to format timestamp to time-only (chat bubble) while
// date grouping is handled separately by the timeline separators
const formatMessageTime = (timestamp: Timestamp | null) => {
  if (!timestamp) return '';

  const date = timestamp instanceof Timestamp ? timestamp.toDate() : timestamp;
  if (!(date instanceof Date)) return '';

  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

// Helper function to extract filename from URL
const extractFileNameFromUrl = (url: string): string => {
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname;
    const filename = pathname.split('/').pop() || 'file';
    return decodeURIComponent(filename);
  } catch {
    return 'file';
  }
};

// Helper function to determine file type from URL or filename
const getFileType = (
  url: string,
  originalType?: string
): 'text' | 'image' | 'file' => {
  // If no URL, default to text
  if (!url) return 'text';

  // First check URL extension - this is often more reliable than the stored type
  const extension = url.split('.').pop()?.toLowerCase();
  const imageExtensions = [
    'jpg',
    'jpeg',
    'png',
    'gif',
    'webp',
    'svg',
    'bmp',
    'tiff',
    'ico',
  ];

  if (extension && imageExtensions.includes(extension)) {
    return 'image';
  }

  // Check the original type from Firebase
  if (originalType) {
    if (originalType.startsWith('image/') || originalType === 'image') {
      return 'image';
    }
    if (originalType === 'text') return 'text';
    if (originalType === 'file') return 'file';
  }

  // Check if URL contains image indicators
  const lowerUrl = url.toLowerCase();
  if (
    lowerUrl.includes('image') ||
    lowerUrl.includes('photo') ||
    lowerUrl.includes('picture') ||
    lowerUrl.includes('.jpg') ||
    lowerUrl.includes('.jpeg') ||
    lowerUrl.includes('.png') ||
    lowerUrl.includes('.gif') ||
    lowerUrl.includes('.webp')
  ) {
    return 'image';
  }

  // If we have a fileUrl but no clear type, assume it's a file (not text)
  if (url && originalType === 'text') {
    return 'file';
  }

  return originalType === 'text' ? 'text' : 'file';
};

// Build a day bucket key and label for timeline grouping
const getDateGroupInfo = (timestamp: Timestamp | Date | null | undefined) => {
  if (!timestamp) return { key: 'unknown', label: 'Unknown date' };

  const date = timestamp instanceof Timestamp
    ? timestamp.toDate()
    : timestamp instanceof Date
      ? timestamp
      : null;

  if (!date) return { key: 'unknown', label: 'Unknown date' };

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const key = `${year}-${month}-${day}`;

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  const label = key === todayKey
    ? 'Today'
    : key === yesterdayKey
      ? 'Yesterday'
      : date.toLocaleDateString();

  return { key, label };
};

// Local Message type
type Message = {
  id: string;
  sender: 'user' | 'other';
  text: string;
  time: string;
  status?: 'sent' | 'delivered' | 'seen';
  typing?: boolean;
  createdAt?: unknown; // Accept unknown, use type guard
  senderName?: string;
  senderPicture?: string;
  isDeleted?: boolean;
  type?: 'text' | 'image' | 'file';
  fileUrl?: string;
  fileName?: string;
};

interface ChatBoxProps {
  chatRoomId?: string;
  chatType?: 'individual' | 'group'; // Add chat type
  selectedUser?: {
    id: string;
    name: string;
    profilePicture?: string;
  } | null;
  selectedGroup?: {
    id: string;
    name: string;
    groupPicture?: string;
    members: string[];
    description?: string;
  } | null;
  onMessageSent?: () => void; // Add callback for when message is sent
  onGroupUpdated?: (updatedGroup: {
    id: string;
    name: string;
    groupPicture?: string;
    members: string[];
    description?: string;
  }) => void; // Add callback for group updates
  fcmToken?: string; // Add FCM token for push notifications
}

// Type guard to check if a value is a Firestore Timestamp
function isTimestamp(val: unknown): val is { toDate: () => Date } {
  return (
    !!val &&
    typeof val === 'object' &&
    typeof (val as Record<string, unknown>).toDate === 'function'
  );
}

function ChatBox({
  chatRoomId,
  chatType, // Keep for backward compatibility, but will be auto-detected
  selectedUser,
  selectedGroup,
  onMessageSent,
  onGroupUpdated,
  fcmToken,
}: ChatBoxProps) {
  console.log(selectedUser, 'selected user');

  // Auto-detect chat type based on props if not explicitly provided
  const actualChatType = chatType || (selectedGroup ? 'group' : 'individual');
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [clearedAt, setClearedAt] = useState<Timestamp | null>(null);
  const [showGroupInfoModal, setShowGroupInfoModal] = useState(false);
  const [groupData, setGroupData] = useState<{
    id: string;
    name: string;
    description: string;
    groupPicture?: string;
    members: string[];
    admins: string[];
    userDetails: Record<string, { name: string; profilePicture?: string }>;
  } | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const currentUser = useAuthStore((state: any) => state.user);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { ref, inView } = useInView({
    threshold: 0.5,
  });

  // Keep track of chat room user details
  const [roomUserDetails, setRoomUserDetails] = useState<
    Record<string, { name: string; profilePicture?: string }>
  >({});

  // New state for group members
  const [groupMembers, setGroupMembers] = useState<
    Record<string, { name: string; profilePicture?: string }>
  >({});

  // Local delete confirmation state
  const [deleteModal, setDeleteModal] = useState<
    | { open: false; type?: undefined; targetId?: undefined }
    | { open: true; type: 'message'; targetId: string }
    | { open: true; type: 'chat'; targetId?: undefined }
  >({ open: false });

  // Group messages by day (Today, Yesterday, or calendar date) for timeline separators
  const groupedMessages = useMemo(() => {
    const getMs = (msg: Message) => {
      if (isTimestamp(msg.createdAt)) {
        return (msg.createdAt as Timestamp).toDate().getTime();
      }
      if (msg.createdAt instanceof Date) return msg.createdAt.getTime();
      return 0;
    };

    const sorted = [...messages].sort((a, b) => getMs(a) - getMs(b));
    const groups: { key: string; label: string; items: Message[] }[] = [];

    sorted.forEach(msg => {
      const dateSource = isTimestamp(msg.createdAt)
        ? (msg.createdAt as Timestamp)
        : msg.createdAt instanceof Date
          ? msg.createdAt
          : null;
      const { key, label } = getDateGroupInfo(dateSource as Timestamp | Date | null);
      let group = groups.find(g => g.key === key);
      if (!group) {
        group = { key, label, items: [] };
        groups.push(group);
      }
      group.items.push(msg);
    });

    return groups;
  }, [messages]);

  // Reset any staged attachment when switching chats so selections stay scoped
  useEffect(() => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [chatRoomId]);

  // Enhanced room details fetching for both individual and group chats
  useEffect(() => {
    if (!chatRoomId) return;

    const fetchRoomDetails = async () => {
      try {
        const roomRef = doc(db, 'chats', chatRoomId);
        const roomSnapshot = await getDoc(roomRef);

        if (roomSnapshot.exists()) {
          const roomData = roomSnapshot.data();
          const userDetails = roomData.userDetails || {};

          console.log('Room data:', roomData);
          console.log('User details:', userDetails);

          // Store the user details in state
          setRoomUserDetails(userDetails);

          // For group chats, also store group members
          if (actualChatType === 'group') {
            setGroupMembers(userDetails);

            // Update group info if selectedGroup is provided but missing details
            if (
              selectedGroup &&
              (!roomData.name || roomData.name !== selectedGroup.name)
            ) {
              const updateData: Record<string, string> = {};
              if (selectedGroup.name) updateData.name = selectedGroup.name;
              if (selectedGroup.description)
                updateData.description = selectedGroup.description;
              if (selectedGroup.groupPicture)
                updateData.groupPicture = selectedGroup.groupPicture;

              if (Object.keys(updateData).length > 0) {
                await updateDoc(roomRef, updateData);
              }
            }
          }

          // For individual chats, update user details if needed
          if (
            actualChatType === 'individual' &&
            selectedUser?.id &&
            (!userDetails[selectedUser.id] ||
              userDetails[selectedUser.id].name === 'Unknown User')
          ) {
            const updatedUserDetails = {
              ...userDetails,
              [selectedUser.id]: {
                name: selectedUser.name,
                profilePicture: selectedUser.profilePicture,
              },
            };

            await updateDoc(roomRef, { userDetails: updatedUserDetails });
            setRoomUserDetails(updatedUserDetails);
          }
        }
      } catch (error) {
        console.error('Error fetching room details:', error);
      }
    };

    fetchRoomDetails();
  }, [chatRoomId, selectedUser, selectedGroup, actualChatType]);

  // Listen to clearedAt from the user's chat ref
  useEffect(() => {
    if (!chatRoomId || !currentUser?.id) return;

    const unsubscribe = onSnapshot(
      doc(db, 'users', currentUser.id, 'chats', chatRoomId),
      snapshot => {
        const data = snapshot.data();
        setClearedAt(data?.clearedAt || null);
      },
      error => {
        console.error('Error listening to clearedAt:', error);
      }
    );
    return () => unsubscribe();
  }, [chatRoomId, currentUser?.id]);

  // Enhanced message handling for both individual and group chats
  useEffect(() => {
    if (!chatRoomId) return;

    // Use a ref to check if this is the first real load for this chat ID
    // or maybe simple check if messages list was empty?
    // We only want to show loading spinner on initial fetch, not on every update (e.g. typing, new message)
    if (!initialLoadComplete) {
      setLoading(true);
    }

    let loadingTimeout: NodeJS.Timeout | undefined;

    const unsubscribe = listenForMessages(chatRoomId, firestoreMessages => {
      // Filter messages based on clearedAt timestamp
      let filteredMessages = firestoreMessages;
      if (clearedAt) {
        // Handle clearedAt timestamp
        const clearedAtDate =
          clearedAt instanceof Timestamp ? clearedAt.toDate() : null;
        const clearedAtMs = clearedAtDate ? clearedAtDate.getTime() : 0;

        filteredMessages = firestoreMessages.filter(msg => {
          if (!msg.timestamp) return true; // Keep messages with pending timestamps (just sent)

          const msgDate =
            msg.timestamp instanceof Timestamp ? msg.timestamp.toDate() : null;
          const msgMs = msgDate ? msgDate.getTime() : 0;

          // Keep message if it was sent after clearedAt
          return msgMs > clearedAtMs;
        });
      }

      const formattedMessages: Message[] = filteredMessages.map(msg => {
        const isCurrentUser = msg.senderId === currentUser?.id;
        const senderId = msg.senderId;
        const senderDetails =
          (actualChatType === 'group' ? groupMembers : roomUserDetails)[
          senderId
          ] || {};

        let time = '';
        if (isTimestamp(msg.timestamp)) {
          time = formatMessageTime(msg.timestamp);
        }

        const detectedType = getFileType(msg.fileUrl || '', msg.type);

        return {
          id: msg.messageId || String(Date.now()),
          isDeleted: msg.isDeleted, // This should come from the soft-delete
          sender: isCurrentUser ? 'user' : 'other',
          text: msg.text,
          time,
          status: msg.isSeen ? 'seen' : 'delivered',
          createdAt: msg.timestamp,
          type: detectedType,
          fileUrl: msg.fileUrl,
          fileName: msg.fileUrl
            ? extractFileNameFromUrl(msg.fileUrl)
            : undefined,
          senderName: isCurrentUser
            ? currentUser.name || currentUser.full_name || 'You'
            : senderDetails.name ||
            (actualChatType === 'individual'
              ? selectedUser?.name
              : 'Group Member') ||
            'User',
          senderPicture: isCurrentUser
            ? currentUser.profile_picture_url || ImagePath.chat_profile2
            : senderDetails.profilePicture ||
            (actualChatType === 'individual'
              ? selectedUser?.profilePicture
              : selectedGroup?.groupPicture) ||
            ImagePath.chat_profile,
        };
      });

      setMessages(formattedMessages);

      if (loadingTimeout) clearTimeout(loadingTimeout);
      setLoading(false);
      setInitialLoadComplete(true);
    });

    if (currentUser?.id) {
      markUnseenMessagesAsSeen(chatRoomId, currentUser.id);
    }

    return () => {
      if (unsubscribe) unsubscribe();
      if (loadingTimeout) clearTimeout(loadingTimeout);
    };
  }, [
    chatRoomId,
    actualChatType,
    currentUser?.id,
    currentUser?.name,
    currentUser?.full_name,
    currentUser?.profile_picture_url,
    selectedUser?.id,
    selectedUser?.name,
    selectedUser?.profilePicture,
    selectedGroup?.name,
    selectedGroup?.groupPicture,
    roomUserDetails,
    groupMembers,
    clearedAt,
  ]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Mark messages as seen when they're in view
  useEffect(() => {
    if (inView && chatRoomId && currentUser?.id) {
      markUnseenMessagesAsSeen(chatRoomId, currentUser.id);
    }
  }, [inView, chatRoomId, currentUser?.id]);

  // Enhanced send message function
  const handleSend = async (e: React.FormEvent) => {
    console.log("chatRoomId-----", chatRoomId)
    e.preventDefault();
    if (
      (!newMessage.trim() && !selectedFile) ||
      !chatRoomId ||
      !currentUser?.id ||
      isUploading
    )
      return;

    try {
      setIsUploading(true);

      const roomRef = doc(db, 'chats', chatRoomId);
      const roomSnapshot = await getDoc(roomRef);

      if (roomSnapshot.exists()) {
        const roomData = roomSnapshot.data();

        // Update FCM token if provided
        if (fcmToken && currentUser?.id) {
          await updateUserFcmToken(currentUser.id, fcmToken);
        }

        let fileUrl = '';
        let messageType = 'text';
        let messageText = newMessage.trim();

        // Handle file upload (same logic for both chat types)
        if (selectedFile) {
          try {
            console.log(
              'Starting file upload for:',
              selectedFile.name,
              'Type:',
              selectedFile.type
            );

            const formData = new FormData();
            formData.append('file', selectedFile);

            const response = await post(
              getApiUrl(ENDPOINTS.FILE.UPLOAD),
              formData,
              {
                headers: {
                  'Content-Type': 'multipart/form-data',
                },
              }
            );

            console.log('File upload response:', response);

            if (response.isSuccess && response.data) {
              fileUrl =
                response.data.data?.image_url ||
                response.data.data?.file_url ||
                response.data.fileUrl ||
                response.data.url ||
                response.data.image_url ||
                response.data.file_url;
              messageType = selectedFile.type?.startsWith('image/')
                ? 'image'
                : 'file';

              console.log('File uploaded successfully:', {
                fileUrl,
                messageType,
                selectedFileType: selectedFile.type,
                responseData: response.data,
              });

              if (!messageText) {
                messageText = selectedFile.name;
              }
            } else {
              console.error('File upload failed:', response);
              throw new Error(response.error || 'File upload failed');
            }
          } catch (error) {
            console.error('File upload error:', error);
            setIsUploading(false);
            alert('Failed to upload file. Please try again.');
            return;
          }
        }

        // Send message based on chat type
        if (actualChatType === 'group') {
          // For group chat, send to all members
          const members = roomData.members || [];
          console.log('Sending group message:', {
            chatRoomId,
            senderId: currentUser.id,
            members,
            messageText,
            messageType,
            fileUrl,
          });

          await sendGroupMessage(
            chatRoomId,
            currentUser.id,
            members,
            messageText,
            messageType,
            fileUrl
          );
        } else {
          // For individual chat, send to specific receiver
          const participants = roomData.members || [];
          console.log('Chat participants:', participants);
          const receiverId = participants.find(
            (id: string) => id !== currentUser.id
          );

          if (receiverId) {
            console.log('Sending individual message:', {
              chatRoomId,
              senderId: currentUser.id,
              receiverId,
              messageText,
              messageType,
              fileUrl,
            });

            await sendMessage(
              chatRoomId,
              currentUser.id,
              receiverId,
              messageText,
              messageType,
              fileUrl
            );
          } else {
            console.error('Receiver ID not found in chat room');
          }
        }

        setNewMessage('');
        setSelectedFile(null);

        if (onMessageSent) {
          onMessageSent();
        }
      } else {
        console.error('Chat room not found');
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsUploading(false);
    }
  };

  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (limit to 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  // Handle file picker button click
  const handleFilePickerClick = () => {
    fileInputRef.current?.click();
  };

  // Remove selected file
  const removeSelectedFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle group header click to show group info modal
  const handleGroupHeaderClick = async () => {
    if (!selectedGroup || !chatRoomId) return;

    try {
      // Fetch the latest group data from Firebase
      const chatRef = doc(db, 'chats', chatRoomId);
      const chatSnapshot = await getDoc(chatRef);

      if (chatSnapshot.exists()) {
        const chatData = chatSnapshot.data();
        setGroupData({
          id: chatRoomId,
          name: chatData.name || selectedGroup.name,
          description: chatData.description || selectedGroup.description || '',
          groupPicture: chatData.groupPicture || selectedGroup.groupPicture,
          members: chatData.members || selectedGroup.members,
          admins: chatData.admins || [],
          userDetails: chatData.userDetails || {},
        });
        setShowGroupInfoModal(true);
      }
    } catch (error) {
      console.error('Error fetching group data:', error);
    }
  };

  const handleDeleteMessage = (messageId: string) => {
    if (!chatRoomId || !currentUser?.id || isDeleting) return;
    setDeleteModal({ open: true, type: 'message', targetId: messageId });
  };

  const handleDeleteChat = () => {
    if (!chatRoomId || !currentUser?.id || isDeleting) return;
    setDeleteModal({ open: true, type: 'chat' });
  };

  const showClearChat = Boolean(chatRoomId);

  const confirmDelete = async () => {
    if (!deleteModal.open || !currentUser?.id || isDeleting) return;

    setIsDeleting(true);
    try {
      if (deleteModal.type === 'message' && deleteModal.targetId) {
        await deleteMessage(chatRoomId as string, deleteModal.targetId);
        onMessageSent?.();
      } else if (deleteModal.type === 'chat') {
        await deleteChatForUser(chatRoomId as string, currentUser.id);
        setMessages([]);
        setNewMessage('');
        onMessageSent?.();
      }
    } catch (error) {
      console.error('Failed to delete:', error);
    } finally {
      setIsDeleting(false);
      setDeleteModal({ open: false });
    }
  };

  // Enhanced chat header for both individual and group chats
  const renderChatHeader = () => {
    if (actualChatType === 'group' && selectedGroup) {
      return (
        <div
          className="chat-heading"
          style={{ cursor: 'pointer' }}
          onClick={handleGroupHeaderClick}
          title="Click to view group info"
        >
          <div className="chat-profile">
            <img
              src={selectedGroup.groupPicture || ImagePath.chat_profile}
              alt="Group"
              onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                e.currentTarget.src = ImagePath.chat_profile;
              }}
            />
          </div>
          <div className='chat_name'>
            <h3>{selectedGroup.name || 'Group Chat'}</h3>
            <small style={{ opacity: 0.7, fontSize: '12px' }}>
              {selectedGroup.members.length} members
            </small>
          </div>
          {showClearChat && (
            <button
              type="button"
              onClick={handleDeleteChat}
              disabled={isDeleting}
              style={{ marginLeft: 'auto' }}
              className="btn btn-outline-danger btn-sm clear_chat"
            >
              Clear Chat
            </button>
          )}
        </div>
      );
    } else {
      return (
        <div className="chat-heading">
          <div className="chat-profile">
            <img
              src={selectedUser?.profilePicture || ImagePath.chat_profile}
              alt="Profile"
              onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                e.currentTarget.src = ImagePath.chat_profile;
              }}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div className='chat_name'>
          <h3>
            {selectedUser?.name && selectedUser.name !== 'Unknown User'
              ? selectedUser.name
              : roomUserDetails[selectedUser?.id || '']?.name ||
              'Select a Contact'}
          </h3>
          </div>
          {showClearChat && (
            <button
              type="button"
              onClick={handleDeleteChat}
              disabled={isDeleting}
              style={{ marginLeft: 'auto' }}
              className="btn btn-outline-danger btn-sm clear_chat"
            >
              Clear Chat
            </button>
          )}
        </div>
      );
    }
  };

  // Rest of the component remains the same
  return (
    <>
      {renderChatHeader()}

      {!chatRoomId ? (
        <div className="chat-body d-flex align-items-center justify-content-center">
          <p className="text-muted">
            Select a conversation or start a new chat
          </p>
        </div>
      ) : loading && !initialLoadComplete ? (
        <div className="chat-body loading d-flex align-items-center justify-content-center">
          <div className="loading-spinner">
            <div
              className="spinner-border text-primary"
              role="status"
              style={{ width: '2rem', height: '2rem' }}
            >
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted mt-2">Loading messages...</p>
          </div>
        </div>
      ) : (
        <div className={`chat-body ${loading ? 'loading' : 'loaded'}`}>
          {messages.length === 0 ? (
            <>
              {' '}
              <div
                className="d-flex align-items-center justify-content-center"
                style={{ height: '90%' }}
              >
                <p className="text-muted">
                  {actualChatType === 'group'
                    ? 'No messages yet. Start the group conversation!'
                    : 'No messages yet. Start a conversation!'}
                </p>
              </div>
              {selectedFile && (
                <div
                  style={{
                    padding: '12px',
                    background: selectedFile.type?.startsWith('image/')
                      ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                      : 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
                    borderRadius: '12px',
                    marginBottom: '12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    color: 'white',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      flex: 1,
                    }}
                  >
                    <span style={{ fontSize: '20px', marginRight: '10px' }}>
                      {selectedFile.type?.startsWith('image/')
                        ? '�️'
                        : selectedFile.name.toLowerCase().includes('.pdf')
                          ? '📄'
                          : selectedFile.name.toLowerCase().includes('.doc')
                            ? '📝'
                            : selectedFile.name
                              .toLowerCase()
                              .includes('.txt')
                              ? '📄'
                              : '�📎'}
                    </span>
                    <div>
                      <div
                        style={{
                          fontSize: '14px',
                          fontWeight: '600',
                          marginBottom: '2px',
                          wordBreak: 'break-word',
                        }}
                      >
                        {selectedFile.name}
                      </div>
                      <div style={{ fontSize: '12px', opacity: 0.9 }}>
                        {(selectedFile.size / 1024).toFixed(1)} KB • Ready
                        to send
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeSelectedFile}
                    style={{
                      background: 'rgba(255,255,255,0.2)',
                      border: 'none',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      fontSize: '16px',
                      width: '32px',
                      height: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      transition: 'background-color 0.2s ease',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.backgroundColor =
                        'rgba(255,255,255,0.3)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.backgroundColor =
                        'rgba(255,255,255,0.2)';
                    }}
                  >
                    ✕
                  </button>
                </div>
              )}
              <div className="chat-bottom">
                <form onSubmit={handleSend}>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                    accept="image/*,.pdf,.doc,.docx,.txt"
                  />



                  <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                    <button
                      type="button"
                      className="add"
                      onClick={handleFilePickerClick}
                      disabled={isUploading}
                    >
                      <IoMdAdd />
                    </button>
                    <input
                      type="text"
                      placeholder={
                        isUploading ? 'Uploading...' : 'Type Your Message...'
                      }
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      disabled={!chatRoomId || isUploading}
                      style={{ flex: 1 }}
                    />
                    <button
                      type="submit"
                      className="send"
                      disabled={
                        !chatRoomId ||
                        isUploading ||
                        (!newMessage.trim() && !selectedFile)
                      }
                    >
                      {isUploading ? '...' : <RiSendPlaneFill />}
                    </button>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <>
              <ul className="chat-list">
                {groupedMessages.map(group => (
                  <React.Fragment key={group.key}>
                    <li
                      className="chat-date-divider"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '12px 0',
                      }}
                    >
                      <span
                        style={{
                          background: '#f5f5f5',
                          color: '#555',
                          padding: '6px 12px',
                          borderRadius: '16px',
                          fontSize: '12px',
                          fontWeight: 600,
                          letterSpacing: '0.3px',
                          textTransform: 'uppercase',
                        }}
                      >
                        {group.label}
                      </span>
                    </li>
                    {group.items.map(msg => (
                      <li
                        key={msg.id}
                        className={`${msg.sender === 'user' ? 'reply' : 'send'}${msg.typing ? ' typing' : ''
                          } message-container`}
                        ref={msg.sender === 'other' ? ref : undefined}
                      >
                        <div className="chat-list-profile-flex">
                          {msg.sender !== 'user' && (
                            <div className="chat-list-profile">
                              <img
                                src={
                                  msg.senderPicture ||
                                  (actualChatType === 'individual'
                                    ? selectedUser?.profilePicture
                                    : selectedGroup?.groupPicture) ||
                                  ImagePath.chat_profile
                                }
                                alt="Chat profile"
                                onError={(
                                  e: React.SyntheticEvent<HTMLImageElement>
                                ) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src = ImagePath.chat_profile;
                                }}
                              />
                            </div>
                          )}
                        </div>
                        <div className="chat-content-chat">
                          <div className="chat-content-li">
                            {/* Show sender name for group chats when it's not the current user */}
                            {/* {msg.sender !== 'user' &&
                              actualChatType === 'group' && (
                                <small
                                  className="sender-name"
                                  style={{
                                    opacity: 0.7,
                                    display: 'block',
                                    marginBottom: '2px',
                                    fontWeight: '600',
                                  }}
                                >
                                  {msg.senderName}
                                </small>
                              )} */}

                            {msg.isDeleted ? (
                              <div className="deleted-message-notice" style={{ position: 'relative' }}>
                                <span>This message has been deleted</span>
                                <span className="message-time">{msg.time}</span>
                              </div>
                            ) : msg.type === 'image' && msg.fileUrl ? (
                              <div className="message-image message-bubble-with-time">
                                <img
                                  src={msg.fileUrl}
                                  alt="Shared image"
                                  style={{
                                    maxWidth: msg.sender === 'user' ? '220px' : '250px',
                                    maxHeight: msg.sender === 'user' ? '280px' : '300px',
                                    // borderRadius: '12px',
                                    cursor: 'pointer',
                                    // objectFit: 'cover',
                                    // boxShadow: msg.sender === 'user'
                                    //   ? '0 2px 12px rgba(116, 185, 255, 0.3)'
                                    //   : '0 2px 8px rgba(0,0,0,0.1)',
                                    transition: 'transform 0.2s ease',
                                    display: 'block',
                                    width: 'auto',
                                    height: 'auto',
                                    border: msg.sender === 'user'
                                      ? '2px solid rgba(116, 185, 255, 0.2)'
                                      : 'none',
                                  }}
                                  onClick={() => window.open(msg.fileUrl, '_blank')}
                                  onMouseEnter={e => {
                                    e.currentTarget.style.transform = 'scale(1.02)';
                                  }}
                                  onMouseLeave={e => {
                                    e.currentTarget.style.transform = 'scale(1)';
                                  }}
                                  onLoad={() => {
                                    // Image loaded successfully
                                  }}
                                  onError={(
                                    e: React.SyntheticEvent<HTMLImageElement>
                                  ) => {
                                    // Hide the failed image and show a fallback
                                    e.currentTarget.style.display = 'none';
                                    const parent = e.currentTarget.parentElement;
                                    if (
                                      parent &&
                                      !parent.querySelector('.image-fallback')
                                    ) {
                                      const fallbackDiv =
                                        document.createElement('div');
                                      fallbackDiv.className = 'image-fallback';
                                      const isUserMessage = msg.sender === 'user';
                                      fallbackDiv.innerHTML = `
                                        <div style="
                                          display: flex;
                                          align-items: center;
                                          padding: 12px;
                                          background: ${isUserMessage
                                          ? 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)'
                                          : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                        };
                                          border-radius: 12px;
                                          color: white;
                                          cursor: pointer;
                                          min-width: ${isUserMessage ? '180px' : '200px'
                                        };
                                          box-shadow: ${isUserMessage
                                          ? '0 2px 12px rgba(116, 185, 255, 0.3)'
                                          : '0 2px 8px rgba(0,0,0,0.1)'
                                        };
                                        ">
                                          <div style="margin-right: 12px; font-size: 20px;">🖼️</div>
                                          <div>
                                            <div style="font-weight: 600; font-size: 14px;">
                                              ${msg.fileName || 'Image'}
                                            </div>
                                            <div style="font-size: 12px; opacity: 0.8;">
                                              Click to view
                                            </div>
                                          </div>
                                        </div>
                                      `;
                                      fallbackDiv.onclick = () =>
                                        window.open(msg.fileUrl, '_blank');
                                      parent.appendChild(fallbackDiv);
                                    }
                                  }}
                                />
                                <span className="message-time">{msg.time}</span>
                              </div>
                            ) : msg.type === 'file' && msg.fileUrl ? (
                              <div
                                className="message-file"
                                style={{
                                  display: 'inline-block',
                                  maxWidth: '100%',
                                }}
                              >
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding:
                                      msg.sender === 'user' ? '8px 12px' : '12px',
                                    background:
                                      msg.sender === 'user'
                                        ? 'transparent'
                                        : 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
                                    borderRadius:
                                      msg.sender === 'user' ? '8px' : '12px',
                                    cursor: 'pointer',
                                    color: msg.sender === 'user' ? '#333' : 'white',
                                    minWidth:
                                      msg.sender === 'user' ? '160px' : '200px',
                                    maxWidth:
                                      msg.sender === 'user' ? '200px' : '250px',
                                    boxShadow:
                                      msg.sender === 'user'
                                        ? '0 1px 3px rgba(0,0,0,0.1)'
                                        : '0 2px 8px rgba(0,0,0,0.1)',
                                    transition:
                                      'transform 0.2s ease, box-shadow 0.2s ease',
                                    border:
                                      msg.sender === 'user'
                                        ? '1px solid rgba(0,0,0,0.1)'
                                        : 'none',
                                  }}
                                  onClick={() => window.open(msg.fileUrl, '_blank')}
                                  onMouseEnter={e => {
                                    e.currentTarget.style.transform =
                                      msg.sender === 'user'
                                        ? 'translateY(-1px)'
                                        : 'translateY(-2px)';
                                    e.currentTarget.style.boxShadow =
                                      msg.sender === 'user'
                                        ? '0 2px 6px rgba(0,0,0,0.15)'
                                        : '0 4px 16px rgba(116, 185, 255, 0.4)';
                                  }}
                                  onMouseLeave={e => {
                                    e.currentTarget.style.transform =
                                      'translateY(0)';
                                    e.currentTarget.style.boxShadow =
                                      msg.sender === 'user'
                                        ? '0 1px 3px rgba(0,0,0,0.1)'
                                        : '0 2px 8px rgba(0,0,0,0.1)';
                                  }}
                                >
                                  <div
                                    style={{
                                      marginRight: '10px',
                                      fontSize:
                                        msg.sender === 'user' ? '18px' : '24px',
                                      display: 'flex',
                                      alignItems: 'center',
                                    }}
                                  >
                                    {msg.fileName?.toLowerCase().includes('.pdf')
                                      ? '📄'
                                      : msg.fileName?.toLowerCase().includes('.doc')
                                        ? '📝'
                                        : msg.fileName
                                          ?.toLowerCase()
                                          .includes('.txt')
                                          ? '📄'
                                          : '📎'}
                                  </div>
                                  <div style={{ flex: 1 }}>
                                    <div
                                      style={{
                                        fontWeight: '600',
                                        fontSize:
                                          msg.sender === 'user' ? '13px' : '14px',
                                        marginBottom: '2px',
                                        wordBreak: 'break-word',
                                      }}
                                    >
                                      {msg.fileName || 'File'}
                                    </div>
                                    <div
                                      style={{
                                        fontSize:
                                          msg.sender === 'user' ? '11px' : '12px',
                                        opacity: msg.sender === 'user' ? 0.6 : 0.9,
                                        display: 'flex',
                                        alignItems: 'center',
                                      }}
                                    >
                                      <span>Click to download</span>
                                      <span style={{ marginLeft: '4px' }}>⬇️</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="message-bubble-with-time">
                                <p
                                  style={{
                                    margin: 0,
                                    fontSize: '14px',
                                    lineHeight: '1.4',
                                    wordBreak: 'break-word',
                                  }}
                                >
                                   {/* Show sender name for group chats when it's not the current user */}
                            {msg.sender !== 'user' &&
                              actualChatType === 'group' && (
                                <small
                                  className="sender-name"
                                  style={{
                                    opacity: 0.7,
                                    display: 'block',
                                    marginBottom: '2px',
                                    fontWeight: '600',
                                  }}
                                >
                                  {msg.senderName}
                                </small>
                              )}
                                  {msg.text}
                                  <span className="message-time">{msg.time} <div className="message-status-icon">
                                    {msg.sender === 'user' && !msg.typing && (
                                      <IoCheckmarkDone
                                        style={{
                                          color:
                                            msg.status === 'seen' ? '#9667e0' : 'inherit',
                                          fontSize: '14px',
                                        }}
                                      />
                                    )}
                                  </div></span>
                                </p>


                              </div>
                            )}

                          </div>
                          {msg.sender === 'user' && !msg.isDeleted && (
                            <div style={{ marginTop: '4px', textAlign: 'right' }}>
                              <button
                                type="button"
                                className="btn btn-link btn-sm dlt-btn p-0"
                                onClick={() => handleDeleteMessage(msg.id)}
                                disabled={isDeleting || isUploading}
                              >
                                <RiDeleteBinLine />
                              </button>
                            </div>
                          )}
                        </div>
                      </li>
                    ))}
                  </React.Fragment>
                ))}
                {selectedFile && (
                  <div
                    style={{
                      padding: '12px',
                      background: selectedFile.type?.startsWith('image/')
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        : 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
                      borderRadius: '12px',
                      marginBottom: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      color: 'white',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        flex: 1,
                      }}
                    >
                      <span style={{ fontSize: '20px', marginRight: '10px' }}>
                        {selectedFile.type?.startsWith('image/')
                          ? '�️'
                          : selectedFile.name.toLowerCase().includes('.pdf')
                            ? '📄'
                            : selectedFile.name.toLowerCase().includes('.doc')
                              ? '📝'
                              : selectedFile.name
                                .toLowerCase()
                                .includes('.txt')
                                ? '📄'
                                : '�📎'}
                      </span>
                      <div>
                        <div
                          style={{
                            fontSize: '14px',
                            fontWeight: '600',
                            marginBottom: '2px',
                            wordBreak: 'break-word',
                          }}
                        >
                          {selectedFile.name}
                        </div>
                        <div style={{ fontSize: '12px', opacity: 0.9 }}>
                          {(selectedFile.size / 1024).toFixed(1)} KB • Ready
                          to send
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeSelectedFile}
                      style={{
                        background: 'rgba(255,255,255,0.2)',
                        border: 'none',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        fontSize: '16px',
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        transition: 'background-color 0.2s ease',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.backgroundColor =
                          'rgba(255,255,255,0.3)';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.backgroundColor =
                          'rgba(255,255,255,0.2)';
                      }}
                    >
                      ✕
                    </button>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </ul>

              <div className="chat-bottom">
                <form onSubmit={handleSend}>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                    accept="image/*,.pdf,.doc,.docx,.txt"
                  />



                  <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                    <button
                      type="button"
                      className="add"
                      onClick={handleFilePickerClick}
                      disabled={isUploading}
                    >
                      <IoMdAdd />
                    </button>
                    <input
                      type="text"
                      placeholder={
                        isUploading ? 'Uploading...' : 'Type Your Message...'
                      }
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      disabled={!chatRoomId || isUploading}
                      style={{ flex: 1 }}
                    />
                    <button
                      type="submit"
                      className="send"
                      disabled={
                        !chatRoomId ||
                        isUploading ||
                        (!newMessage.trim() && !selectedFile)
                      }
                    >
                      {isUploading ? '...' : <RiSendPlaneFill />}
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}
        </div>
      )}

      {/* Group Info Modal */}
      {groupData && (
        <GroupInfoModal
          show={showGroupInfoModal}
          onHide={() => setShowGroupInfoModal(false)}
          groupData={groupData}
          currentUserId={currentUser?.id}
          onGroupUpdated={async () => {
            // Refresh group data
            if (chatRoomId) {
              try {
                const chatRef = doc(db, 'chats', chatRoomId);
                const chatSnapshot = await getDoc(chatRef);

                if (chatSnapshot.exists()) {
                  const chatData = chatSnapshot.data();
                  const updatedGroupData = {
                    id: chatRoomId,
                    name: chatData.name || selectedGroup?.name || '',
                    description:
                      chatData.description || selectedGroup?.description || '',
                    groupPicture:
                      chatData.groupPicture || selectedGroup?.groupPicture,
                    members: chatData.members || [],
                    admins: chatData.admins || [],
                    userDetails: chatData.userDetails || {},
                  };

                  setGroupData(updatedGroupData);

                  // Also update the parent's selectedGroup if callback is provided
                  if (onGroupUpdated) {
                    onGroupUpdated({
                      id: chatRoomId,
                      name: chatData.name || selectedGroup?.name || '',
                      groupPicture:
                        chatData.groupPicture || selectedGroup?.groupPicture,
                      members: chatData.members || [],
                      description:
                        chatData.description ||
                        selectedGroup?.description ||
                        '',
                    });
                  }
                }
              } catch (error) {
                console.error('Error refreshing group data:', error);
              }
            }
            // Also trigger parent refresh to update chat list
            onMessageSent?.();
          }}
        />
      )}

      {deleteModal.open && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
          }}
        >
          <div
            style={{
              background: 'white',
              borderRadius: '12px',
              width: '320px',
              maxWidth: '90vw',
              padding: '20px',
              boxShadow: '0 12px 28px rgba(0,0,0,0.15)',
            }}
          >
            <h5 style={{ marginBottom: '8px' }}>
              {deleteModal.type === 'chat'
                ? 'Clear chat?'
                : 'Delete message?'}
            </h5>
            <p style={{ marginBottom: '16px', color: '#444', fontSize: '14px' }}>
              {deleteModal.type === 'chat'
                ? 'This removes the chat for you. Others keep their copy.'
                : 'This removes the message for everyone (only sender can delete).'}
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setDeleteModal({ open: false })}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={confirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ChatBox;

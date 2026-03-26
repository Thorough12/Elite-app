/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Timestamp, doc, serverTimestamp, updateDoc, onSnapshot, collection } from 'firebase/firestore';
import { useEffect, useMemo, useState } from 'react';
import { Button, Modal, Tab, Tabs } from 'react-bootstrap';
import { MdOutlineKeyboardArrowDown } from 'react-icons/md';
import { db } from '../config/firebase';
import { useEmployees, useMembers } from '../hooks/useEmployees';
import {
  ChatFilterType,
  getOrCreateChatId,
  getUserChatsFromFirestore,
} from '../services/firebaseChatService';
import useAuthStore from '../stores/useAuthStore';
import { iconMap } from '../theme/Icons';
import { ImagePath } from '../theme/ImagePath';
import { Employee, Patient } from '../types/users';
import InputField from './common/InputField';
import { getProfilePictureBasedOnGender } from './HeaderProfile';

// Helper function to format timestamp to readable time
const formatMessageTime = (timestamp: Timestamp | null) => {
  if (!timestamp) return '';

  const date = timestamp instanceof Timestamp ? timestamp.toDate() : timestamp;
  if (!(date instanceof Date)) return '';

  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const dayDiff = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (dayDiff === 0) {
    // Today, show time
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (dayDiff === 1) {
    // Yesterday
    return 'Yesterday';
  } else if (dayDiff < 7) {
    // Show day of week
    return date.toLocaleDateString([], { weekday: 'long' });
  } else {
    // Show date
    return date.toLocaleDateString();
  }
};

interface ChatRoomWithUser {
  id: string;
  type?: string; // Add type field
  name?: string; // Add name field for groups
  groupPicture?: string; // Add group picture
  description?: string; // Add description
  isGroup?: boolean; // Add isGroup flag
  participants: string[];
  unreadCount?: number; // Add unreadCount
  lastMessage?: {
    text?: string;
    senderId?: string;
    createdAt?: Timestamp | null;
    isDeleted?: boolean;
  };
  updatedAt: Timestamp | null;
  createdAt: Timestamp | null;
  userDetails?: Record<
    string,
    {
      name: string;
      profilePicture?: string;
    }
  >;
  otherUser: {
    id: string;
    name: string;
    profilePicture?: string;
  };
}

interface ChatTabProps {
  onChatSelect: (
    roomId: string,
    user: { id: string; name: string; profilePicture?: string }
  ) => void;
  onCreateGroup?: () => void;
  activeChatId?: string; // Add active chat ID prop
  userFilter?: 'staffs' | 'patients';
}

// Returns url only if it looks remotely fetchable; otherwise empty string to avoid storing local asset paths
const safeRemoteUrl = (url?: string | null) => {
  if (!url) return '';
  const lower = url.toLowerCase();
  return lower.startsWith('http://') || lower.startsWith('https://')
    ? url
    : '';
};

function CaregiversTab({
  onChatSelect,
  onCreateGroup,
  activeChatId,
  userFilter,
}: ChatTabProps) {
  const [search, setSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [userType, setUserType] = useState<'staffs' | 'patients'>(
    userFilter ?? 'staffs'
  );
  const [messagesOpen, setMessagesOpen] = useState(true);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [chatRooms, setChatRooms] = useState<ChatRoomWithUser[]>([]);
  const [_, setChatRoomsRaw] = useState<any[]>([]);
  const [isLoadingChats, setIsLoadingChats] = useState(true);
  const [isCreatingChat, setIsCreatingChat] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const currentUser = useAuthStore((state: any) => state.user);

  // Load user's chat rooms
  const loadChatRooms = async () => {
    if (!currentUser?.id) return;
    // Don't set loading on each update to avoid flicker
    // setIsLoadingChats(true);
    try {
      // Fetch all chat rooms for current user
      const rooms = await getUserChatsFromFirestore(currentUser.id);
      setChatRoomsRaw(rooms);
      console.log(rooms, 'Chat rooms loaded for user');

      // Process each room to add otherUser field for individual chats or group info for group chats
      const roomsWithUserDetails = await Promise.all(
        rooms.map(async room => {
          // Check if this is a group chat (has type 'group' or more than 2 members)
          const isGroupChat =
            room.type === 'group' ||
            (room.participants && room.participants.length > 2);

          if (isGroupChat) {
            // For group chats, use the group name and details
            return {
              ...room,
              isGroup: true,
              otherUser: {
                id: room.id, // Use chat room ID as identifier
                name: room.name || 'Group Chat',
                profilePicture: room.groupPicture || ImagePath.chat_profile,
              },
            } as ChatRoomWithUser;
          } else {
            // For individual chats, find the other participant
            const otherUserId =
              room.participants?.find((id: string) => id !== currentUser.id) ||
              '';

            // Use stored user details if available from chat document
            const storedUserDetails = room.userDetails?.[otherUserId];
            
            // Default user details if none found
            const otherUser = {
              id: otherUserId,
              name: storedUserDetails?.name || 'Unknown User',
              profilePicture:
                storedUserDetails?.avatarUrl || ImagePath.chat_profile,
            };

            return {
              ...room,
              isGroup: false,
              otherUser,
            } as ChatRoomWithUser;
          }
        })
      );

      setChatRooms(roomsWithUserDetails);
    } catch (error) {
      console.error('Error loading chat rooms:', error);
    } finally {
      setIsLoadingChats(false);
    }
  };

  useEffect(() => {
    let unsubscribe: () => void;
    
    if (currentUser?.id) {
       setIsLoadingChats(true);
       loadChatRooms(); // Initial load

       // Listen for changes in user's chat list (new messages, cleared chats, etc.)
       unsubscribe = onSnapshot(collection(db, 'users', currentUser.id, 'chats'), () => {
          loadChatRooms();
       });
    }
    
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [currentUser?.id]);

  const refreshChatRooms = () => {
    console.log('Refreshing chat rooms...');
    loadChatRooms();
  };

  // Use hooks with search parameters based on user type
  const { data: patients = [], isLoading: isLoadingPatients } = useMembers({
    search: userType === 'patients' ? userSearch : undefined,
  });
  

  const { data: staffs = [], isLoading: isLoadingStaffs } = useEmployees({
    search: userType === 'staffs' ? userSearch : undefined,
  });

  useEffect(() => {
    if (userFilter) {
      setUserType(userFilter);
    }
  }, [userFilter]);

  const staffIds = useMemo(() => {
    const ids: string[] = [];
    if (Array.isArray(staffs)) {
      staffs.forEach((staff: Employee) => {
        const staffUserId = (staff as any).user_id;
        if (staffUserId) ids.push(staffUserId);
        if (staff.id) ids.push(staff.id);
      });
    }
    return new Set(ids);
  }, [staffs]);

  const patientIds = useMemo(() => {
    const ids: string[] = [];
    if (Array.isArray(patients)) {
      patients.forEach((patient: Patient) => {
        const patientUserId = (patient as any).user_id;
        if (patientUserId) ids.push(patientUserId);
        if (patient.id) ids.push(patient.id);
      });
    }
    return new Set(ids);
  }, [patients]);

  // Update other user details after loading staffs and patients
  useEffect(() => {
    if (isLoadingStaffs && isLoadingPatients) return;

    console.log(staffs, 'Staffs loaded in CaregiversTab');
    console.log(patients, 'Patients loaded in CaregiversTab');

    // Create a map of all users for quick lookup
    const allUsers = new Map();

    if (Array.isArray(staffs)) {
      staffs?.forEach((staff: Employee) => {
        allUsers.set(staff.id, {
          id: staff.id,
          name: staff.full_name || staff.name || 'Unknown Staff',
          profilePicture: staff.profile_picture_url || ImagePath.chat_profile,
        });
      });
    }

    if (Array.isArray(patients)) {
      patients?.forEach((patient: Patient) => {
        allUsers.set(patient.id, {
          id: patient.id,
          name: patient.client_name,
          profilePicture: patient.profile_picture_url || ImagePath.chat_profile,
        });
      });
    }

    // Only update chatRooms if user details have changed
    setChatRooms(prevRooms => {
      if (prevRooms.length === 0) return prevRooms;
      let changed = false;
      const updatedRooms = prevRooms.map(room => {
        const otherUserId = room.otherUser.id;
        const userDetails = allUsers.get(otherUserId);
        if (userDetails) {
          // Shallow compare
          const prev = room.otherUser;
          if (
            prev.name !== userDetails.name ||
            prev.profilePicture !== userDetails.profilePicture
          ) {
            changed = true;
            return {
              ...room,
              otherUser: userDetails,
            };
          }
        }
        return room;
      });
      return changed ? updatedRooms : prevRooms;
    });
  }, [staffs, patients, isLoadingStaffs, isLoadingPatients]);

  const handleStartNewChat = () => {
    if (userFilter) {
      setUserType(userFilter);
    }
    setShowNewChatModal(true);
  };

  const handleCloseModal = () => {
    setShowNewChatModal(false);
  };

  // Use refreshChatRooms after creating a chat
  const handleUserSelect = async (
    userId: string,
    name: string,
    profilePicture?: string
  ) => {
    if (!currentUser?.id || isCreatingChat) return;
    if (!userId) {
      console.error('Cannot create chat: target userId is missing');
      return;
    }

    setIsCreatingChat(true);
    try {
      // Prepare user info for both users
      const userInfo = {
        [currentUser.id]: {
          name: `${currentUser.firstName} ${currentUser.lastName}`,
          avatarUrl: safeRemoteUrl(currentUser.profile_picture_url),
          profilePicture: safeRemoteUrl(currentUser.profile_picture_url),
        },
        [userId]: {
          name: name,
          avatarUrl: safeRemoteUrl(profilePicture),
          profilePicture: safeRemoteUrl(profilePicture),
        },
      };

      console.log('Creating chat with user info:', userInfo);

      // Create or get existing chat room with user details
      const chatId = await getOrCreateChatId(currentUser.id, userId, userInfo);
      console.log(`Chat room created or found with ID: ${chatId} for user ${userId}`);

      // Refresh chat rooms after creating a chat
      refreshChatRooms();

      console.log('Selected user, chatId:', chatId, userId, name);

      // Pass room ID and user details to parent component
      onChatSelect(chatId, { id: userId, name, profilePicture });

      // Close the modal
      handleCloseModal();
    } catch (error) {
      console.error('Error creating chat room:', error);
    } finally {
      setIsCreatingChat(false);
    }
  };

  // Handle selecting a chat room from the list
  const handleChatRoomSelect = async (
    roomId: string,
    otherUser: { id: string; name: string; profilePicture?: string },
    room?: ChatRoomWithUser
  ) => {
    // Check if this is a group chat
    if (room?.isGroup) {
      // For group chats, pass the group information
      onChatSelect(roomId, otherUser);
      return;
    }

    // For individual chats, check if user is "Unknown User" or needs updating
    if (otherUser.name === 'Unknown User') {
      console.log(
        `Attempting to resolve unknown user with ID: ${otherUser.id}`
      );

      // Try to find this user in our users lists
      let userDetails;
      if (staffs && staffs.length > 0) {
        const staff = staffs.find(
          (s: Employee) =>
            s.id === otherUser.id || (s as any).user_id === otherUser.id
        );
        if (staff) {
          userDetails = {
            id: staff.id,
            name: staff.name,
            profilePicture: staff.profile_picture_url,
          };
        }
      }

      if (!userDetails && patients && patients.length > 0) {
        const patient = patients.find((p: Patient) => p.id === otherUser.id);
        if (patient) {
          userDetails = {
            id: patient.id,
            name: patient.client_name,
            profilePicture: patient.profile_picture_url,
          };
        }
      }

      // If we found updated details, use them
      if (userDetails) {
        console.log(`Updating Unknown User with details:`, userDetails);
        otherUser = userDetails as any;

        // Update the chat document in Firestore
        if (currentUser?.id) {
            const userInfo = {
              [currentUser.id]: {
                name: `${currentUser.firstName} ${currentUser.lastName}`,
                avatarUrl: safeRemoteUrl(currentUser.profile_picture_url),
                profilePicture: safeRemoteUrl(currentUser.profile_picture_url),
              },
              [otherUser.id]: {
                name: otherUser.name,
                avatarUrl: safeRemoteUrl(otherUser.profilePicture),
                profilePicture: safeRemoteUrl(otherUser.profilePicture),
              },
            };

          try {
            // Update the chat document directly with userDetails
            const chatRef = doc(db, 'chats', roomId);
            await updateDoc(chatRef, {
              userDetails: userInfo,
              lastUpdated: serverTimestamp(),
            });
            console.log(`Updated chat ${roomId} with user details`);

            // Also update user chat reference with getOrCreateChatId
            await getOrCreateChatId(currentUser.id, otherUser.id, userInfo);

            // Refresh chat rooms to show updated data
            refreshChatRooms();
          } catch (err) {
            console.error('Error updating chat room:', err);
          }
        }
      }
    }

    // Call the parent's handler with the room ID and user details
    onChatSelect(roomId, otherUser);
  };

  // Helper function to render chat list for each tab
  const renderChatList = (filterType: ChatFilterType) => {
    const tabFilteredRooms = chatRooms.filter(room => {
      // Enforce employee/patient scope per parent tab; always allow groups
      const matchesUserScope = (() => {
        if (room.isGroup) return true;
        if (userFilter === 'staffs') {
          return staffIds.size === 0 || staffIds.has(room.otherUser.id);
        }
        if (userFilter === 'patients') {
          return patientIds.size === 0 || patientIds.has(room.otherUser.id);
        }
        return true;
      })();

      if (!matchesUserScope) return false;

      // First filter by search
      const matchesSearch =
        room.otherUser.name.toLowerCase().includes(search.toLowerCase()) ||
        ((room.lastMessage?.isDeleted
          ? 'this message was deleted'
          : room.lastMessage?.text || '')
        )
          .toLowerCase()
          .includes(search.toLowerCase());

      if (!matchesSearch) return false;

      // Then filter by tab type
      switch (filterType) {
        case 'personal':
          return (
            room.type === 'individual' ||
            (!room.type && room.participants.length === 2)
          );
        case 'group':
          return (
            room.type === 'group' ||
            room.isGroup === true ||
            (room.name && room.participants.length > 2)
          );
        case 'all':
        default:
          return true;
      }
    });

    if (isLoadingChats) {
      return (
        <div className="text-center py-3">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted mt-2">Loading chats...</p>
        </div>
      );
    }

    if (tabFilteredRooms.length === 0) {
      const emptyMessage = {
        all: 'No conversations yet',
        personal: 'No personal chats yet',
        group: 'No group chats yet',
      }[filterType];

      return (
        <div className="text-center py-3">
          <p className="text-muted">{emptyMessage}</p>
        </div>
      );
    }
    console.log(tabFilteredRooms, 'Filtered chat rooms for tab:', filterType);

    // Sort by most recent activity (lastMessageTime/updatedAt desc)
    const sortedRooms = [...tabFilteredRooms].sort((a, b) => {
      const getMillis = (ts: Timestamp | null) => {
        if (!ts) return 0;
        // Firestore Timestamp has toMillis; fallback to Date
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const anyTs: any = ts as any;
        if (typeof anyTs.toMillis === 'function') return anyTs.toMillis();
        if (ts instanceof Date) return ts.getTime();
        if (typeof (ts as any).toDate === 'function') {
          const d = (ts as any).toDate();
          return d instanceof Date ? d.getTime() : 0;
        }
        return 0;
      };

      const timeA = getMillis((a as any).updatedAt || a.lastMessage?.createdAt || null);
      const timeB = getMillis((b as any).updatedAt || b.lastMessage?.createdAt || null);
      return timeB - timeA;
    });

    return (
      <ul className="chat-list-ul">
        {sortedRooms.map(room => {
          const isActive = activeChatId === room.id;
          const lastMessagePreview = room.lastMessage?.isDeleted
            ? 'This message was deleted'
            : room.lastMessage?.text || 'Start a conversation';
          return (
            <li
              key={room.id}
              onClick={() =>
                handleChatRoomSelect(room.id, room.otherUser, room)
              }
              className={isActive ? 'active-chat' : ''}
              style={{
                backgroundColor: isActive ? '#e8f4fd' : 'transparent',
                borderLeft: isActive
                  ? '4px solid #007bff'
                  : '4px solid transparent',
                transition: 'all 0.2s ease',
                cursor: 'pointer',
                borderRadius: isActive ? '0 8px 8px 0' : '0',
                margin: '2px 0',
                position: 'relative',
                boxShadow: isActive ? '0 2px 8px rgba(0,123,255,0.15)' : 'none',
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = '#f8f9fa';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              <div className="chat-list-list">
                <div className="chat-profile">
                  <img
                    src={room.otherUser.profilePicture}
                    alt={room.otherUser.name}
                    onError={e => {
                      (e.target as HTMLImageElement).src =
                        ImagePath.chat_profile;
                    }}
                  />
                </div>
                <div className="chat-profile-content">
                  <div className="profile_name_w">
                    <h4
                      style={{
                        color: isActive ? '#007bff' : 'inherit',
                        fontWeight: isActive ? '600' : 'normal',
                      }}
                    >
                      {room.otherUser.name}
                      {/* Show type indicator for debugging */}
                      <small
                        style={{
                          marginLeft: '8px',
                          opacity: 0.6,
                          fontSize: '10px',
                          color: isActive ? '#007bff' : 'inherit',
                        }}
                      >
                        ({room.type || (room.isGroup ? 'group' : 'individual')})
                      </small>
                    </h4>
                    <span
                      style={{
                        color: isActive ? '#007bff' : 'inherit',
                        fontWeight: isActive ? '500' : 'normal',
                      }}
                    >
                      {formatMessageTime(
                        room.lastMessage?.createdAt || room.updatedAt
                      )}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p
                      style={{
                        color: isActive ? '#007bff' : 'inherit',
                        fontWeight: isActive ? '500' : 'normal',
                        margin: 0,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        flex: 1
                      }}
                    >
                      {lastMessagePreview}
                    </p>
                    {room.unreadCount ? (
                      <span
                        className="badge rounded-pill"
                        style={{ marginLeft: '8px', fontSize: '0.7rem', backgroundColor: '#9667e0' }}
                      >
                        {room.unreadCount > 99 ? '99+' : room.unreadCount}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="caregivers_tab_wrap">
      <div className="chat-src-box">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <p className="d-flex align-items-center justify-content-between w-100 m-1">
            <h4 className="mb-0">Messages</h4>
            <div className="d-flex gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={handleStartNewChat}
                className="start-chat-btn"
                style={{
                  backgroundColor: '#9667e0',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '0.375rem 0.75rem',
                }}
              >
                Start New Chat
              </Button>
              {onCreateGroup && (
                <Button
                  variant="success"
                  size="sm"
                  onClick={onCreateGroup}
                  className="create-group-btn"
                  style={{
                    backgroundColor: '#28a745',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '0.375rem 0.75rem',
                  }}
                >
                  Create Group
                </Button>
              )}
            </div>
          </p>
        </div>
        <form>
          <InputField
            type="search"
            placeholder="Search"
            value={search}
            id="search"
            leftIcon={iconMap.search}
            name="search"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setSearch(e.target.value)
            }
          />
        </form>
      </div>

      {/* New Chat Modal */}
      <Modal show={showNewChatModal} onHide={handleCloseModal} centered className='start_new_chat'>
        <Modal.Header
          closeButton
          style={{ borderBottom: 'none', paddingBottom: 0 }}
        >
          <Modal.Title
            style={{ width: '100%', textAlign: 'center', fontWeight: 'bold' }}
          >
            Start New Chat
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ padding: '1rem' }}>
          <div className="mb-3">
            <div className="position-relative">
              <input
                type="text"
                className="form-control"
                placeholder="Search users"
                value={userSearch}
                onChange={e => setUserSearch(e.target.value)}
                style={{
                  borderRadius: '20px',
                  padding: '0.75rem 1rem 0.75rem 2.5rem',
                  boxShadow: 'none',
                  border: '1px solid #dee2e6',
                }}
              />
              <span
                className="position-absolute"
                style={{
                  left: '15px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  className="bi bi-search text-muted"
                  viewBox="0 0 16 16"
                >
                  <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z" />
                </svg>
              </span>
            </div>
          </div>

          {userFilter ? (
            <div className="text-center text-muted mb-3">
              Showing {userFilter === 'staffs' ? 'staff' : 'patient'} users
            </div>
          ) : (
            <div className="mb-4 d-flex justify-content-center">
              <div className="form-check form-check-inline">
                <input
                  className="form-check-input"
                  type="radio"
                  name="userTypeRadio"
                  id="staffsRadio"
                  value="staffs"
                  checked={userType === 'staffs'}
                  onChange={e =>
                    setUserType(e.target.value as 'staffs' | 'patients')
                  }
                  style={{ cursor: 'pointer' }}
                />
                <label
                  className="form-check-label"
                  htmlFor="staffsRadio"
                  style={{ cursor: 'pointer' }}
                >
                  Staffs
                </label>
              </div>
              <div className="form-check form-check-inline">
                <input
                  className="form-check-input"
                  type="radio"
                  name="userTypeRadio"
                  id="patientsRadio"
                  value="patients"
                  checked={userType === 'patients'}
                  onChange={e =>
                    setUserType(e.target.value as 'staffs' | 'patients')
                  }
                  style={{ cursor: 'pointer' }}
                />
                <label
                  className="form-check-label"
                  htmlFor="patientsRadio"
                  style={{ cursor: 'pointer' }}
                >
                  Patients
                </label>
              </div>
            </div>
          )}
          <div className="user-list">
            {userType === 'staffs'
              ? Array.isArray(staffs)
                ? staffs?.map((staff: Employee, index: number) => (
                    <div
                      key={staff.id || index}
                      className="user-item d-flex align-items-center p-2 mb-2"
                      onClick={() =>
                        handleUserSelect(
                          (staff as any).user_id || '',
                          staff.full_name || staff.name || 'Unknown Staff',
                          staff.profile_picture_url ||
                            getProfilePictureBasedOnGender(staff?.gender || '')
                        )
                      }
                      style={{
                        cursor: 'pointer',
                        borderRadius: '8px',
                        transition: 'background-color 0.2s',
                      }}
                      onMouseOver={e =>
                        (e.currentTarget.style.backgroundColor = '#f8f9fa')
                      }
                      onMouseOut={e =>
                        (e.currentTarget.style.backgroundColor = 'transparent')
                      }
                    >
                      <div className="user-avatar me-3">
                        <img
                          src={
                            staff.profile_picture_url || ImagePath.chat_profile
                          }
                          alt={staff.full_name || staff.name || ''}
                          style={{ width: 40, height: 40, borderRadius: '50%' }}
                          onError={e => {
                            (e.target as HTMLImageElement).src =
                              ImagePath.chat_profile;
                          }}
                        />
                      </div>
                      <div className="user-info">
                        <h6 className="mb-0">
                          {staff.full_name || staff.name}
                        </h6>
                        <small className="text-muted">
                          {staff.role || 'Staff'}
                        </small>
                      </div>
                    </div>
                  ))
                : null
              : Array.isArray(patients)
                ? patients?.map((patient: Patient, index: number) => (
                    <div
                      key={patient.id || index}
                      className="user-item d-flex align-items-center p-2 mb-2"
                      onClick={() =>
                        handleUserSelect(
                          patient?.user_id || '',
                          patient.client_name ||
                            patient.name ||
                            'Unknown Patient',
                          patient.profile_picture_url ||
                            getProfilePictureBasedOnGender(
                              patient?.gender || ''
                            )
                        )
                      }
                      style={{
                        cursor: 'pointer',
                        borderRadius: '8px',
                        transition: 'background-color 0.2s',
                      }}
                      onMouseOver={e =>
                        (e.currentTarget.style.backgroundColor = '#f8f9fa')
                      }
                      onMouseOut={e =>
                        (e.currentTarget.style.backgroundColor = 'transparent')
                      }
                    >
                      <div className="user-avatar me-3">
                        <img
                          src={
                            patient.profile_picture_url ||
                            ImagePath.chat_profile
                          }
                          alt={patient.client_name || patient.name || ''}
                          style={{ width: 40, height: 40, borderRadius: '50%' }}
                          onError={e => {
                            (e.target as HTMLImageElement).src =
                              ImagePath.chat_profile;
                          }}
                        />
                      </div>
                      <div className="user-info">
                        <h6 className="mb-0">
                          {patient.client_name || patient.name}
                        </h6>
                        <small className="text-muted">
                          {patient.role || 'Patient'}
                        </small>
                      </div>
                    </div>
                  ))
                : null}
            {(userType === 'staffs' && staffs.length === 0) ||
            (userType === 'patients' && patients.length === 0) ? (
              <div className="text-center py-3">
                {(userType === 'staffs' && isLoadingStaffs) ||
                (userType === 'patients' && isLoadingPatients) ? (
                  <p className="text-muted">Loading...</p>
                ) : (
                  <p className="text-muted">No users found</p>
                )}
              </div>
            ) : null}
          </div>
        </Modal.Body>
        <Modal.Footer
          style={{
            borderTop: 'none',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <Button
            variant="secondary"
            onClick={handleCloseModal}
            style={{
              backgroundColor: 'transparent',
              color: '#6c757d',
              border: '1px solid #6c757d',
              borderRadius: '4px',
              marginRight: '10px',
            }}
          >
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>

      <div className="tab_under_tab">
        <Tabs defaultActiveKey="home" transition={false} id="settings-tabs">
          <Tab eventKey="home" title="All">
            <div className="for_all_messages">
              <div
                className="tab_under_tab-heading"
                onClick={() => setMessagesOpen(!messagesOpen)}
              >
                <h6>All messages</h6>
                <MdOutlineKeyboardArrowDown
                  style={{
                    transform: messagesOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: '0.3s',
                  }}
                />
              </div>
              <div
                className="accordion-content"
                style={{
                  maxHeight: messagesOpen ? '1000px' : '0',
                  overflow: 'hidden',
                  transition: 'max-height 0.4s ease',
                }}
              >
                {renderChatList('all')}
              </div>
            </div>
          </Tab>

          <Tab eventKey="profile" title="Personal">
            <div className="for_all_messages">
              <div
                className="tab_under_tab-heading"
                onClick={() => setMessagesOpen(!messagesOpen)}
              >
                <h6>Personal chats</h6>
                <MdOutlineKeyboardArrowDown
                  style={{
                    transform: messagesOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: '0.3s',
                  }}
                />
              </div>
              <div
                className="accordion-content"
                style={{
                  maxHeight: messagesOpen ? '1000px' : '0',
                  overflow: 'hidden',
                  transition: 'max-height 0.4s ease',
                }}
              >
                {renderChatList('personal')}
              </div>
            </div>
          </Tab>

          <Tab eventKey="group" title="Group">
            <div className="for_all_messages">
              <div
                className="tab_under_tab-heading"
                onClick={() => setMessagesOpen(!messagesOpen)}
              >
                <h6>Group chats</h6>
                <MdOutlineKeyboardArrowDown
                  style={{
                    transform: messagesOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: '0.3s',
                  }}
                />
              </div>
              <div
                className="accordion-content"
                style={{
                  maxHeight: messagesOpen ? '1000px' : '0',
                  overflow: 'hidden',
                  transition: 'max-height 0.4s ease',
                }}
              >
                {renderChatList('group')}
              </div>
            </div>
          </Tab>
        </Tabs>
      </div>
    </div>
  );
}

export default CaregiversTab;

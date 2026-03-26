import { doc, getDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import toast, { Toaster } from 'react-hot-toast';
import CaregiversTab from '../../components/CaregiversTab';
import ChatBox from '../../components/common/ChatBox';
import CreateGroupChatModal from '../../components/common/CreateGroupChatModal';
import Header from '../../components/layouts/Header';
import Sidebar from '../../components/layouts/Sidebar';
import { db } from '../../config/firebase';
import { useEmployees, useMembers } from '../../hooks/useEmployees';
import { getChatRoomById } from '../../services/firebaseChatService';
import useAuthStore from '../../stores/useAuthStore';
import { Employee, Patient } from '../../types/users';
import { getProfilePictureBasedOnGender } from '../../components/HeaderProfile';

const Message: React.FC = () => {
  const [active, setActive] = useState(false);
  const [selectedChatRoom, setSelectedChatRoom] = useState<string | undefined>(
    undefined
  );
  const [selectedUser, setSelectedUser] = useState<{
    id: string;
    name: string;
    profilePicture?: string;
  } | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<{
    id: string;
    name: string;
    groupPicture?: string;
    members: string[];
    description?: string;
  } | null>(null);
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [refreshChatListTrigger, setRefreshChatListTrigger] = useState(0);

  React.useEffect(() => {
    document.body.classList.add('msg-body-cls');
    return () => {
      document.body.classList.remove('msg-body-cls');
    };
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const currentUser = useAuthStore((state: any) => state.user);

  // Fetch real user data for group creation
  const { data: patients = [] } = useMembers();
  const { data: staffs = [] } = useEmployees();

  // Combine all users for group creation
  const availableUsers: Array<{
    id: string;
    name?: string;
    profilePicture?: string;
    full_name?: string;
    profile_picture_url?: string;
    firstName?: string;
    lastName?: string;
  }> = [
      // Add staff users
      ...(Array.isArray(staffs)
        ? staffs.map((staff: Employee) => ({
          id: (staff as Employee & { user_id?: string }).user_id || staff.id,
          name: staff.full_name || staff.name,
          full_name: staff.full_name || staff.name,
          profile_picture_url:
            staff.profile_picture_url ||
            getProfilePictureBasedOnGender(staff?.gender || ''),
          profilePicture:
            staff.profile_picture_url ||
            getProfilePictureBasedOnGender(staff?.gender || ''),
          firstName: staff.name?.split(' ')[0] || '',
          lastName: staff.name?.split(' ').slice(1).join(' ') || '',
        }))
        : []),
      // Add patient users
      ...(Array.isArray(patients)
        ? patients.map((patient: Patient) => ({
          id: patient.id,
          name: patient.client_name || patient.name,
          full_name: patient.client_name || patient.name,
          profile_picture_url:
            patient.profile_picture_url ||
            getProfilePictureBasedOnGender(patient?.gender || ''),
          profilePicture:
            patient.profile_picture_url ||
            getProfilePictureBasedOnGender(patient?.gender || ''),
          firstName:
            patient.client_name?.split(' ')[0] ||
            patient.name?.split(' ')[0] ||
            '',
          lastName:
            patient.client_name?.split(' ').slice(1).join(' ') ||
            patient.name?.split(' ').slice(1).join(' ') ||
            '',
          gender: patient?.gender || null,
        }))
        : []),
    ];

  const handleChatSelect = async (
    roomId: string,
    user: { id: string; name: string; profilePicture?: string }
  ) => {
    // Check if this is a group chat by checking if the user.id is the same as roomId
    // (which indicates it's a group chat using the room ID as identifier)
    const isGroupChat = user.id === roomId;

    if (isGroupChat) {
      // Handle group chat selection - load group data from Firebase
      setSelectedUser(null);

      try {
        // Fetch the group data from Firebase
        const roomRef = doc(db, 'chats', roomId);
        const roomSnapshot = await getDoc(roomRef);

        if (roomSnapshot.exists()) {
          const roomData = roomSnapshot.data();
          setSelectedGroup({
            id: roomId,
            name: roomData.name || user.name,
            groupPicture: roomData.groupPicture || user.profilePicture,
            members: roomData.members || [],
            description: roomData.description,
          });
        } else {
          // Fallback if room data not found
          setSelectedGroup({
            id: roomId,
            name: user.name,
            groupPicture: user.profilePicture,
            members: [],
            description: undefined,
          });
        }
      } catch (error) {
        console.error('Error loading group data:', error);
        // Fallback on error
        setSelectedGroup({
          id: roomId,
          name: user.name,
          groupPicture: user.profilePicture,
          members: [],
          description: undefined,
        });
      }
    } else {
      // Handle individual chat selection
      setSelectedGroup(null);
      setSelectedUser(user);
    }

    // Set active to show the chat window
    setActive(true);

    // Add a slight delay before setting the chatRoomId to allow for smooth transition
    setTimeout(() => {
      setSelectedChatRoom(roomId);
    }, 100);

    // Pre-fetch the chat room to ensure user details are up to date
    if (roomId && currentUser?.id) {
      try {
        await getChatRoomById(roomId);
      } catch (error) {
        console.error('Error loading chat room:', error);
      }
    }
  }; // Handle group creation
  const handleGroupCreated = (groupInfo: {
    chatRoomId: string;
    groupName: string;
    members: string[];
  }) => {
    // Reset individual selection when selecting group chat
    setSelectedUser(null);

    // Set active to show the chat window
    setActive(true);

    // Set selected group info
    setSelectedGroup({
      id: groupInfo.chatRoomId,
      name: groupInfo.groupName,
      members: groupInfo.members,
      groupPicture: undefined,
      description: undefined,
    });

    // Set the chat room ID
    setSelectedChatRoom(groupInfo.chatRoomId);

    // Refresh chat list
    refreshChatList();

    toast.success(`Group "${groupInfo.groupName}" created successfully!`);
  };

  // Function to refresh the chat list when a message is sent
  const refreshChatList = () => {
    // Increment the trigger to force a re-render of CaregiversTab
    setRefreshChatListTrigger(prev => prev + 1);
  };

  // Go back to chat list on mobile
  const handleBackToList = () => {
    setActive(false);
  };

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main message-page">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-left">
              <div className="chat-content">
                <div className={`chat-users ${active ? 'active' : ''}`}>
                  <div className="ss-tab-style">
                    <Tabs
                      defaultActiveKey="home"
                      transition={false}
                      id="settings-tabs"
                      className="chat-parent-tab"
                    >
                      <Tab eventKey="home" title="Employees">
                        <CaregiversTab
                          userFilter="staffs"
                          onChatSelect={handleChatSelect}
                          onCreateGroup={() => setShowCreateGroupModal(true)}
                          activeChatId={selectedChatRoom}
                          key={refreshChatListTrigger}
                        />
                      </Tab>

                      <Tab eventKey="profile" title="Patients">
                        <CaregiversTab
                          userFilter="patients"
                          onChatSelect={handleChatSelect}
                          onCreateGroup={() => setShowCreateGroupModal(true)}
                          activeChatId={selectedChatRoom}
                          key={refreshChatListTrigger}
                        />
                      </Tab>
                    </Tabs>
                  </div>
                </div>

                <div className={`chat-window ${active ? 'active' : ''}`}>
                  {active && window.innerWidth <= 768 && (
                    <button
                      onClick={handleBackToList}
                      className="back-to-list"
                      style={{
                        backgroundColor: 'transparent',
                        border: 'none',
                        padding: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        cursor: 'pointer',
                        color: '#9667e0',
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        fill="currentColor"
                        viewBox="0 0 16 16"
                      >
                        <path
                          fillRule="evenodd"
                          d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z"
                        />
                      </svg>
                      <span style={{ marginLeft: '5px' }}>Back</span>
                    </button>
                  )}
                  <ChatBox
                    chatRoomId={selectedChatRoom}
                    selectedUser={selectedUser}
                    selectedGroup={selectedGroup}
                    onMessageSent={refreshChatList}
                    onGroupUpdated={updatedGroup => {
                      // Update the selectedGroup state with the latest data
                      setSelectedGroup(updatedGroup);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Group Chat Creation Modal */}
      <CreateGroupChatModal
        show={showCreateGroupModal}
        onHide={() => setShowCreateGroupModal(false)}
        users={availableUsers}
        onGroupCreated={handleGroupCreated}
      />

      {/* Toast Notifications */}
      <Toaster position="top-right" />
    </div>
  );
};

export default Message;

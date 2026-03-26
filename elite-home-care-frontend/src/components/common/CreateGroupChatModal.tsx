import React, { useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { createGroupChat } from '../../services/firebaseChatService';
import useAuthStore from '../../stores/useAuthStore';
import { ImagePath } from '../../theme/ImagePath';

interface User {
  id: string;
  name?: string;
  profilePicture?: string;
  full_name?: string;
  profile_picture_url?: string;
  firstName?: string;
  lastName?: string;
}

interface CreateGroupChatModalProps {
  show: boolean;
  onHide: () => void;
  users: User[];
  onGroupCreated?: (groupInfo: {
    chatRoomId: string;
    groupName: string;
    members: string[];
  }) => void;
}

const CreateGroupChatModal: React.FC<CreateGroupChatModalProps> = ({
  show,
  onHide,
  users,
  onGroupCreated,
}) => {
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const currentUser = useAuthStore(state => state.user);

  const handleMemberToggle = (userId: string) => {
    setSelectedMembers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      return;
    }

    if (selectedMembers.length === 0) {
      return;
    }

    if (!currentUser?.id) {
      return;
    }

    setIsCreating(true);
    try {
      // Prepare user details for the group
      const userDetails: Record<
        string,
        { name: string; profilePicture?: string }
      > = {};

      // Add current user
      userDetails[currentUser.id] = {
        name:
          (currentUser as User).name ||
          (currentUser as User).full_name ||
          currentUser.firstName ||
          'You',
        profilePicture: currentUser.profile_picture_url,
      };

      // Add selected members
      selectedMembers.forEach(memberId => {
        const user = users.find(u => u.id === memberId);
        if (user) {
          userDetails[memberId] = {
            name: user.name || user.full_name || 'Unknown User',
            profilePicture: user.profilePicture || user.profile_picture_url,
          };
        }
      });

      const result = await createGroupChat(
        currentUser.id,
        groupName.trim(),
        selectedMembers,
        userDetails,
        groupDescription.trim()
      );

      if (result.success) {
        // Call the callback with group info
        if (onGroupCreated) {
          onGroupCreated({
            chatRoomId: result.chatRoomId,
            groupName: groupName.trim(),
            members: [currentUser.id, ...selectedMembers],
          });
        }

        // Reset form and close modal
        handleClose();
      }
    } catch (error) {
      console.error('Error creating group:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleClose = () => {
    setGroupName('');
    setGroupDescription('');
    setSelectedMembers([]);
    onHide();
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      size="lg"
      centered
      backdrop="static"
      style={{ zIndex: 1055 }}
    >
      {/* Enhanced Header with Gradient */}
      <Modal.Header
        closeButton
        className="border-0"
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          borderRadius: '0.5rem 0.5rem 0 0',
          padding: '1.5rem 2rem',
        }}
      >
        <Modal.Title
          className="w-100 text-center d-flex align-items-center justify-content-center"
          style={{
            fontSize: '1.5rem',
            fontWeight: '700',
            margin: 0,
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="me-3"
          >
            <path d="M16 4c0-1.11.89-2 2-2s2 .89 2 2-.89 2-2 2-2-.89-2-2zm4 18v-6h2.5l-2.54-7.63A1.5 1.5 0 0 0 18.54 7H16c-.8 0-1.54.37-2 1l-3 4-1.27-1.27A2 2 0 0 0 8.32 10H7c-.55 0-1 .45-1 1s.45 1 1 1h1.32l2 2L8 16H2v2h6c.8 0 1.54-.37 2-1l2-2.67L14.54 17H20z" />
          </svg>
          Create Group Chat
        </Modal.Title>
      </Modal.Header>

      {/* Enhanced Body with Better Spacing */}
      <Modal.Body
        style={{
          padding: '2rem',
          backgroundColor: '#f8f9fa',
          minHeight: '400px',
        }}
      >
        <Form>
          {/* Group Name Field with Icon */}
          <div className="mb-4">
            <label
              className="form-label d-flex align-items-center"
              style={{
                fontWeight: '600',
                color: '#2c3e50',
                fontSize: '1rem',
                marginBottom: '0.75rem',
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="me-2"
              >
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
              Group Name *
            </label>
            <div className="position-relative">
              <input
                type="text"
                className="form-control"
                placeholder="Enter a creative group name..."
                value={groupName}
                onChange={e => setGroupName(e.target.value)}
                maxLength={50}
                style={{
                  borderRadius: '12px',
                  border: '3px solid #e9ecef',
                  padding: '1rem 1.25rem',
                  fontSize: '1rem',
                  fontWeight: '500',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  backgroundColor: '#fff',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
                }}
                onFocus={e => {
                  e.target.style.borderColor = '#667eea';
                  e.target.style.boxShadow =
                    '0 0 0 0.25rem rgba(102, 126, 234, 0.25), 0 4px 20px rgba(0,0,0,0.12)';
                  e.target.style.transform = 'translateY(-1px)';
                }}
                onBlur={e => {
                  e.target.style.borderColor = '#e9ecef';
                  e.target.style.boxShadow = '0 2px 10px rgba(0,0,0,0.08)';
                  e.target.style.transform = 'translateY(0)';
                }}
              />
              <div className="d-flex justify-content-between align-items-center mt-2">
                <small className="text-muted">
                  Choose a memorable name for your group
                </small>
                <small
                  className={`fw-bold ${
                    groupName.length > 40 ? 'text-warning' : 'text-muted'
                  }`}
                >
                  {groupName.length}/50
                </small>
              </div>
            </div>
          </div>

          {/* Description Field with Icon */}
          <div className="mb-4">
            <label
              className="form-label d-flex align-items-center"
              style={{
                fontWeight: '600',
                color: '#2c3e50',
                fontSize: '1rem',
                marginBottom: '0.75rem',
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="me-2"
              >
                <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.89 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
              </svg>
              Description (Optional)
            </label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="What's this group about? Add a brief description..."
              value={groupDescription}
              onChange={e => setGroupDescription(e.target.value)}
              maxLength={200}
              style={{
                borderRadius: '12px',
                border: '3px solid #e9ecef',
                padding: '1rem 1.25rem',
                fontSize: '0.95rem',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                resize: 'none',
                backgroundColor: '#fff',
                boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
                fontFamily: 'inherit',
              }}
              onFocus={e => {
                e.target.style.borderColor = '#667eea';
                e.target.style.boxShadow =
                  '0 0 0 0.25rem rgba(102, 126, 234, 0.25), 0 4px 20px rgba(0,0,0,0.12)';
                e.target.style.transform = 'translateY(-1px)';
              }}
              onBlur={e => {
                e.target.style.borderColor = '#e9ecef';
                e.target.style.boxShadow = '0 2px 10px rgba(0,0,0,0.08)';
                e.target.style.transform = 'translateY(0)';
              }}
            />
            <div className="d-flex justify-content-between align-items-center mt-2">
              <small className="text-muted">
                Help others understand the group's purpose
              </small>
              <small
                className={`fw-bold ${
                  groupDescription.length > 160 ? 'text-warning' : 'text-muted'
                }`}
              >
                {groupDescription.length}/200
              </small>
            </div>
          </div>

          {/* Enhanced Members Selection */}
          <div className="mb-3">
            <label
              className="form-label d-flex align-items-center justify-content-between"
              style={{
                fontWeight: '600',
                color: '#2c3e50',
                fontSize: '1rem',
                marginBottom: '1rem',
              }}
            >
              <div className="d-flex align-items-center">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="me-2"
                >
                  <path d="M16 4c0-1.11.89-2 2-2s2 .89 2 2-.89 2-2 2-2-.89-2-2zm4 18v-6h2.5l-2.54-7.63A1.5 1.5 0 0 0 18.54 7H16c-.8 0-1.54.37-2 1l-3 4-1.27-1.27A2 2 0 0 0 8.32 10H7c-.55 0-1 .45-1 1s.45 1 1 1h1.32l2 2L8 16H2v2h6c.8 0 1.54-.37 2-1l2-2.67L14.54 17H20z" />
                </svg>
                Select Members
              </div>
              <span
                className="badge rounded-pill"
                style={{
                  backgroundColor:
                    selectedMembers.length > 0 ? '#667eea' : '#6c757d',
                  color: 'white',
                  fontSize: '0.85rem',
                  padding: '0.5rem 0.75rem',
                }}
              >
                {selectedMembers.length} selected
              </span>
            </label>

            <div
              style={{
                border: '3px solid #e9ecef',
                borderRadius: '16px',
                backgroundColor: '#fff',
                maxHeight: '320px',
                overflowY: 'auto',
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                scrollbarWidth: 'thin',
              }}
            >
              {users.length === 0 ? (
                <div
                  className="text-center py-5"
                  style={{
                    color: '#6c757d',
                    fontSize: '1rem',
                  }}
                >
                  <svg
                    width="48"
                    height="48"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="mb-3 opacity-50"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                  </svg>
                  <div>No users available to add</div>
                  <small className="text-muted">
                    Check back later for available members
                  </small>
                </div>
              ) : (
                <div className="p-2">
                  {users.map(user => {
                    return (
                      <div
                        key={user.id}
                        onClick={() => handleMemberToggle(user.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '1rem 1.25rem',
                          margin: '0.25rem 0',
                          cursor: 'pointer',
                          backgroundColor: selectedMembers.includes(user.id)
                            ? 'linear-gradient(135deg, #667eea20, #764ba220)'
                            : 'transparent',
                          border: selectedMembers.includes(user.id)
                            ? '2px solid #667eea'
                            : '2px solid transparent',
                          borderRadius: '12px',
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          transform: 'translateZ(0)', // Hardware acceleration
                          position: 'relative',
                        }}
                        onMouseEnter={e => {
                          if (!selectedMembers.includes(user.id)) {
                            e.currentTarget.style.backgroundColor = '#f8f9fa';
                            e.currentTarget.style.transform =
                              'translateY(-2px)';
                            e.currentTarget.style.boxShadow =
                              '0 4px 12px rgba(0,0,0,0.15)';
                          }
                        }}
                        onMouseLeave={e => {
                          if (!selectedMembers.includes(user.id)) {
                            e.currentTarget.style.backgroundColor =
                              'transparent';
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = 'none';
                          }
                        }}
                      >
                        {/* Custom Checkbox */}
                        <div className="me-3" style={{ position: 'relative' }}>
                          <div
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '6px',
                              border: selectedMembers.includes(user.id)
                                ? '3px solid #667eea'
                                : '3px solid #dee2e6',
                              backgroundColor: selectedMembers.includes(user.id)
                                ? '#667eea'
                                : '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s ease',
                              cursor: 'pointer',
                            }}
                          >
                            {selectedMembers.includes(user.id) && (
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="white"
                              >
                                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                              </svg>
                            )}
                          </div>
                        </div>

                        {/* Enhanced Avatar */}
                        <div className="me-3" style={{ position: 'relative' }}>
                          <div
                            style={{
                              width: '48px',
                              height: '48px',
                              borderRadius: '50%',
                              background: selectedMembers.includes(user.id)
                                ? 'linear-gradient(135deg, #667eea, #764ba2)'
                                : '#e9ecef',
                              padding: '3px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <img
                              src={
                                user.profilePicture ||
                                user.profile_picture_url ||
                                ImagePath.chat_profile
                              }
                              alt={user.name || user.full_name || 'User'}
                              style={{
                                width: '100%',
                                height: '100%',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '2px solid white',
                              }}
                              onError={(
                                e: React.SyntheticEvent<HTMLImageElement>
                              ) => {
                                e.currentTarget.src = ImagePath.chat_profile;
                              }}
                            />
                          </div>
                          {selectedMembers.includes(user.id) && (
                            <div
                              style={{
                                position: 'absolute',
                                top: '-4px',
                                right: '-4px',
                                width: '20px',
                                height: '20px',
                                backgroundColor: '#28a745',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: '3px solid white',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                              }}
                            >
                              <svg
                                width="10"
                                height="10"
                                viewBox="0 0 24 24"
                                fill="white"
                              >
                                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                              </svg>
                            </div>
                          )}
                        </div>

                        {/* Enhanced User Info */}
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontWeight: '600',
                              color: selectedMembers.includes(user.id)
                                ? '#667eea'
                                : '#2c3e50',
                              fontSize: '1rem',
                              lineHeight: '1.4',
                              marginBottom: '2px',
                            }}
                          >
                            {user.name || user.full_name || 'Unknown User'}
                          </div>
                          <div
                            style={{
                              color: '#6c757d',
                              fontSize: '0.85rem',
                              fontWeight: '500',
                            }}
                          >
                            ID: {user.id}
                          </div>
                        </div>

                        {/* Selection Badge */}
                        {selectedMembers.includes(user.id) && (
                          <div
                            style={{
                              background:
                                'linear-gradient(135deg, #667eea, #764ba2)',
                              color: 'white',
                              padding: '0.25rem 0.75rem',
                              borderRadius: '20px',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              textTransform: 'uppercase',
                              letterSpacing: '0.5px',
                            }}
                          >
                            Selected
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </Form>
      </Modal.Body>

      {/* Enhanced Footer */}
      <Modal.Footer
        className="border-0"
        style={{
          padding: '1.5rem 2rem 2rem',
          backgroundColor: '#f8f9fa',
          borderRadius: '0 0 0.5rem 0.5rem',
        }}
      >
        <div className="w-100 d-flex gap-3 justify-content-end">
          <Button
            variant="outline-secondary"
            onClick={handleClose}
            disabled={isCreating}
            style={{
              borderRadius: '12px',
              padding: '0.75rem 2rem',
              fontWeight: '600',
              border: '3px solid #6c757d',
              color: '#6c757d',
              fontSize: '1rem',
              transition: 'all 0.3s ease',
              background: 'white',
            }}
            onMouseEnter={e => {
              if (!isCreating) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow =
                  '0 4px 12px rgba(108, 117, 125, 0.3)';
              }
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleCreateGroup}
            disabled={
              isCreating || !groupName.trim() || selectedMembers.length === 0
            }
            style={{
              borderRadius: '12px',
              padding: '0.75rem 2rem',
              fontWeight: '600',
              background:
                isCreating || !groupName.trim() || selectedMembers.length === 0
                  ? '#6c757d'
                  : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              fontSize: '1rem',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
            }}
            onMouseEnter={e => {
              if (
                !isCreating &&
                groupName.trim() &&
                selectedMembers.length > 0
              ) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow =
                  '0 6px 20px rgba(102, 126, 234, 0.6)';
              }
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow =
                '0 4px 15px rgba(102, 126, 234, 0.4)';
            }}
          >
            {isCreating ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                />
                Creating Group...
              </>
            ) : (
              <>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="me-2"
                >
                  <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                </svg>
                Create Group
              </>
            )}
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  );
};

export default CreateGroupChatModal;

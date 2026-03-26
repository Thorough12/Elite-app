import React, { useEffect, useState } from 'react';
import { Badge, Button, Modal, Spinner } from 'react-bootstrap';
import toast from 'react-hot-toast';
import { useEmployees, useMembers } from '../hooks/useEmployees';
import {
  addMembersToGroup,
  removeMembersFromGroup,
} from '../services/firebaseChatService';
import { ImagePath } from '../theme/ImagePath';
import { Employee, Patient } from '../types/users';

// Add custom CSS for modal animations
const modalStyles = `
  .custom-modal-dialog .modal-content {
    border-radius: 20px !important;
    border: none !important;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15) !important;
    animation: modalSlideIn 0.3s ease-out;
  }
  
  @keyframes modalSlideIn {
    from {
      opacity: 0;
      transform: scale(0.95) translateY(-20px);
    }
    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }
  
  .group-info-modal .modal-backdrop {
    backdrop-filter: blur(5px);
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = modalStyles;
  if (!document.querySelector('[data-modal-styles]')) {
    styleElement.setAttribute('data-modal-styles', 'true');
    document.head.appendChild(styleElement);
  }
}

interface GroupMember {
  id: string;
  name: string;
  profilePicture?: string;
  role?: string;
}

interface GroupInfoModalProps {
  show: boolean;
  onHide: () => void;
  groupData: {
    id: string;
    name: string;
    description?: string;
    groupPicture?: string;
    members: string[];
    admins: string[];
    userDetails: Record<string, { name: string; profilePicture?: string }>;
  };
  currentUserId: string;
  onGroupUpdated?: () => void;
}

const GroupInfoModal: React.FC<GroupInfoModalProps> = ({
  show,
  onHide,
  groupData,
  currentUserId,
  onGroupUpdated,
}) => {
  const [showAddMembers, setShowAddMembers] = useState(false);
  const [showRemoveMembers, setShowRemoveMembers] = useState(false);
  const [selectedNewMembers, setSelectedNewMembers] = useState<string[]>([]);
  const [selectedMembersToRemove, setSelectedMembersToRemove] = useState<
    string[]
  >([]);
  const [loading, setLoading] = useState(false);
  const { data: employees } = useEmployees();
  const { data: patients = [] } = useMembers();

  // Combine all users for member addition (staff + patients)
  const availableUsers: Array<{
    id: string;
    name?: string;
    profilePicture?: string;
    full_name?: string;
    profile_picture_url?: string;
    firstName?: string;
    lastName?: string;
    role?: string;
  }> = [
    // Add staff users
    ...(Array.isArray(employees)
      ? employees.map((staff: Employee) => ({
          id: (staff as Employee & { user_id?: string }).user_id || staff.id,
          name: staff.full_name || staff.name,
          full_name: staff.full_name || staff.name,
          profile_picture_url: staff.profile_picture_url,
          profilePicture: staff.profile_picture_url,
          firstName: staff.name?.split(' ')[0] || '',
          lastName: staff.name?.split(' ').slice(1).join(' ') || '',
          role: staff.role || 'Staff',
        }))
      : []),
    // Add patient users
    ...(Array.isArray(patients)
      ? patients.map((patient: Patient) => ({
          id: patient.id,
          name: patient.client_name || patient.name,
          full_name: patient.client_name || patient.name,
          profile_picture_url: patient.profile_picture_url,
          profilePicture: patient.profile_picture_url,
          firstName:
            patient.client_name?.split(' ')[0] ||
            patient.name?.split(' ')[0] ||
            '',
          lastName:
            patient.client_name?.split(' ').slice(1).join(' ') ||
            patient.name?.split(' ').slice(1).join(' ') ||
            '',
          role: 'Client',
        }))
      : []),
  ];

  // Reset states when modal is hidden or group data changes
  useEffect(() => {
    if (!show) {
      setShowAddMembers(false);
      setShowRemoveMembers(false);
      setSelectedNewMembers([]);
      setSelectedMembersToRemove([]);
    }
  }, [show]);

  // Reset selected members when group data changes (after add/remove operations)
  useEffect(() => {
    setSelectedNewMembers([]);
    setSelectedMembersToRemove([]);
  }, [groupData.members]);

  // Get group members with their details
  const groupMembers: GroupMember[] = groupData.members.map(memberId => ({
    id: memberId,
    name: groupData.userDetails[memberId]?.name || 'Unknown User',
    profilePicture: groupData.userDetails[memberId]?.profilePicture,
    role: groupData.admins.includes(memberId) ? 'Admin' : 'Member',
  }));

  // Get available users to add (exclude current members)
  const availableUsersToAdd = availableUsers.filter(user => {
    // Ensure we have the user ID and they're not already a member
    const isAlreadyMember = groupData.members.includes(user.id);
    if (isAlreadyMember) {
      console.log(
        `🚫 Excluding user ${user.name} (${user.id}) - already a member`
      );
    }
    return !isAlreadyMember;
  });

  console.log(
    `✅ Available users for adding (${availableUsersToAdd.length}):`,
    availableUsersToAdd.map(user => `${user.name} (${user.id})`)
  );
  console.log(
    `👥 Current group members (${groupData.members.length}):`,
    groupData.members
  );
  console.log(
    `👤 Total users from hooks (${availableUsers.length}):`,
    availableUsers.map(user => `${user.name} (${user.id}) - ${user.role}`)
  );

  // Get removable members (exclude current user if they're the only admin)
  const removableMembers = groupMembers.filter(member => {
    // Can't remove yourself
    if (member.id === currentUserId) return false;
    // Can't remove if this would leave no admins
    if (member.role === 'Admin' && groupData.admins.length === 1) return false;
    return true;
  });

  const handleToggleNewMember = (userId: string) => {
    setSelectedNewMembers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleToggleMemberForRemoval = (memberId: string) => {
    setSelectedMembersToRemove(prev =>
      prev.includes(memberId)
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleAddMembers = async () => {
    if (selectedNewMembers.length === 0) {
      toast.error('Please select at least one member to add');
      return;
    }

    setLoading(true);
    try {
      // Prepare user details for new members
      const newUserDetails: Record<
        string,
        { name: string; profilePicture?: string }
      > = {};

      selectedNewMembers.forEach(memberId => {
        const employee = Array.isArray(employees)
          ? employees.find((emp: Employee) => emp.id === memberId)
          : null;

        if (employee) {
          const profilePicture =
            employee.profilePicture ||
            employee.profile_picture_url ||
            employee.avatarUrl;

          const userDetail: { name: string; profilePicture?: string } = {
            name: employee.name || employee.full_name || 'Unknown User',
          };

          if (profilePicture && profilePicture.trim() !== '') {
            userDetail.profilePicture = profilePicture;
          }

          newUserDetails[memberId] = userDetail;
        } else {
          newUserDetails[memberId] = {
            name: 'Unknown User',
          };
        }
      });

      await addMembersToGroup(groupData.id, selectedNewMembers, newUserDetails);

      toast.success(
        `Added ${selectedNewMembers.length} member(s) to the group`
      );
      setSelectedNewMembers([]);
      setShowAddMembers(false);
      onGroupUpdated?.();
    } catch (error) {
      console.error('Error adding members:', error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to add members to the group';
      toast.error(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMembers = async () => {
    if (selectedMembersToRemove.length === 0) {
      toast.error('Please select at least one member to remove');
      return;
    }

    setLoading(true);
    try {
      await removeMembersFromGroup(
        groupData.id,
        selectedMembersToRemove,
        currentUserId
      );

      toast.success(
        `Removed ${selectedMembersToRemove.length} member(s) from the group`
      );
      setSelectedMembersToRemove([]);
      setShowRemoveMembers(false);
      onGroupUpdated?.();
    } catch (error) {
      console.error('Error removing members:', error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to remove members from the group';
      toast.error(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const isCurrentUserAdmin = groupData.admins.includes(currentUserId);

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="lg"
      centered
      className="group-info-modal"
      style={{
        backdropFilter: 'blur(5px)',
      }}
      dialogClassName="custom-modal-dialog"
    >
      <Modal.Header
        closeButton
        className="border-0 pb-0"
        style={{
          background: 'linear-gradient(135deg, #6f42c1 0%, #5a2d91 100%)',
          borderRadius: '20px 20px 0 0',
          color: 'white',
          padding: '25px 30px 20px',
        }}
      >
        <Modal.Title className="w-100">
          <div className="d-flex align-items-center">
            <div className="position-relative me-3">
              <img
                src={groupData.groupPicture || ImagePath.chat_profile}
                alt={groupData.name}
                className="rounded-circle"
                style={{
                  width: '60px',
                  height: '60px',
                  objectFit: 'cover',
                  border: '3px solid rgba(255, 255, 255, 0.3)',
                }}
                onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                  e.currentTarget.src = ImagePath.chat_profile;
                }}
              />
              <div
                className="position-absolute"
                style={{
                  bottom: '2px',
                  right: '2px',
                  width: '18px',
                  height: '18px',
                  background: '#28a745',
                  borderRadius: '50%',
                  border: '3px solid white',
                }}
              ></div>
            </div>
            <div className="flex-grow-1">
              <h4 className="mb-1 text-white fw-bold">{groupData.name}</h4>
              <div className="d-flex align-items-center">
                <Badge
                  style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    color: 'white',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    borderRadius: '12px',
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: '500',
                  }}
                >
                  <i className="fas fa-users me-1"></i>
                  {groupMembers.length} members
                </Badge>
              </div>
              {groupData.description && (
                <small
                  className="mt-2 d-block"
                  style={{
                    color: 'rgba(255, 255, 255, 0.8)',
                    fontSize: '13px',
                  }}
                >
                  {groupData.description}
                </small>
              )}
            </div>
          </div>
        </Modal.Title>
      </Modal.Header>

      <Modal.Body
        style={{
          padding: '30px',
          background: '#ffffff',
          maxHeight: '500px',
          overflowY: 'auto',
        }}
      >
        {!showAddMembers && !showRemoveMembers ? (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h6
                  className="mb-1"
                  style={{
                    color: '#2c3e50',
                    fontSize: '16px',
                    fontWeight: '600',
                  }}
                >
                  <i
                    className="fas fa-users me-2"
                    style={{ color: '#6f42c1' }}
                  ></i>
                  Group Members ({groupMembers.length})
                </h6>
                {showRemoveMembers && (
                  <small className="text-muted">Select members to remove</small>
                )}
              </div>
              {isCurrentUserAdmin && (
                <div className="d-flex gap-2">
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => setShowRemoveMembers(true)}
                    disabled={removableMembers.length === 0}
                    style={{
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: '500',
                    }}
                  >
                    <i className="fas fa-user-minus me-1"></i>
                    Remove
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setShowAddMembers(true)}
                    style={{
                      background:
                        'linear-gradient(135deg, #6f42c1 0%, #5a2d91 100%)',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: '500',
                    }}
                  >
                    <i className="fas fa-user-plus me-1"></i>
                    Add Members
                  </Button>
                </div>
              )}
            </div>

            <div
              style={{
                borderRadius: '12px',
                border: '1px solid rgba(0,0,0,0.08)',
                background: '#ffffff',
              }}
            >
              {groupMembers.map((member, index) => (
                <div
                  key={member.id}
                  className="d-flex align-items-center justify-content-between p-3"
                  style={{
                    borderBottom:
                      index < groupMembers.length - 1
                        ? '1px solid rgba(0,0,0,0.05)'
                        : 'none',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div className="d-flex align-items-center">
                    <div className="position-relative me-3">
                      <img
                        src={member.profilePicture || ImagePath.chat_profile}
                        alt={member.name}
                        className="rounded-circle"
                        style={{
                          width: '45px',
                          height: '45px',
                          objectFit: 'cover',
                          border: '2px solid rgba(111, 66, 193, 0.1)',
                        }}
                        onError={(
                          e: React.SyntheticEvent<HTMLImageElement>
                        ) => {
                          e.currentTarget.src = ImagePath.chat_profile;
                        }}
                      />
                      <div
                        className="position-absolute"
                        style={{
                          bottom: '-2px',
                          right: '-2px',
                          width: '12px',
                          height: '12px',
                          background: '#28a745',
                          borderRadius: '50%',
                          border: '2px solid white',
                        }}
                      ></div>
                    </div>
                    <div>
                      <div
                        className="fw-medium mb-1"
                        style={{
                          color: '#2c3e50',
                          fontSize: '14px',
                        }}
                      >
                        {member.name}
                        {member.id === currentUserId && (
                          <span
                            className="ms-2"
                            style={{
                              color: '#6f42c1',
                              fontSize: '12px',
                              fontWeight: '500',
                            }}
                          >
                            (You)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Badge
                    style={{
                      background:
                        member.role === 'Admin'
                          ? 'linear-gradient(135deg, #ffc107 0%, #ff8c00 100%)'
                          : 'linear-gradient(135deg, #6c757d 0%, #5a6268 100%)',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '11px',
                      fontWeight: '500',
                      color: 'white',
                    }}
                  >
                    {member.role === 'Admin' ? (
                      <>
                        <i className="fas fa-crown me-1"></i>Admin
                      </>
                    ) : (
                      <>
                        <i className="fas fa-user me-1"></i>Member
                      </>
                    )}
                  </Badge>
                </div>
              ))}
            </div>
          </>
        ) : showRemoveMembers ? (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h6
                  className="mb-1"
                  style={{
                    color: '#2c3e50',
                    fontSize: '16px',
                    fontWeight: '600',
                  }}
                >
                  <i
                    className="fas fa-user-minus me-2"
                    style={{ color: '#dc3545' }}
                  ></i>
                  Remove Members
                </h6>
                <small className="text-muted">
                  Select members to remove from the group
                </small>
              </div>
              <div className="d-flex gap-2">
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => {
                    setShowRemoveMembers(false);
                    setSelectedMembersToRemove([]);
                  }}
                  style={{
                    borderRadius: '8px',
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: '500',
                  }}
                >
                  <i className="fas fa-times me-1"></i>
                  Cancel
                </Button>
                {selectedMembersToRemove.length > 0 && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={handleRemoveMembers}
                    disabled={loading}
                    style={{
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: '500',
                    }}
                  >
                    {loading ? (
                      <>
                        <Spinner
                          as="span"
                          animation="border"
                          size="sm"
                          role="status"
                          aria-hidden="true"
                          className="me-1"
                        />
                        Removing...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-trash me-1"></i>
                        Remove ({selectedMembersToRemove.length})
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>

            {removableMembers.length === 0 ? (
              <div
                className="text-center py-5"
                style={{
                  background:
                    'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                  borderRadius: '12px',
                  border: '1px solid rgba(0,0,0,0.05)',
                }}
              >
                <i
                  className="fas fa-info-circle mb-3"
                  style={{
                    fontSize: '48px',
                    color: '#6c757d',
                  }}
                ></i>
                <p className="text-muted mb-0">
                  No members available to remove
                </p>
              </div>
            ) : (
              <div
                style={{
                  borderRadius: '12px',
                  border: '1px solid rgba(0,0,0,0.08)',
                  background: '#ffffff',
                }}
              >
                {removableMembers.map((member, index) => (
                  <div
                    key={member.id}
                    className="d-flex align-items-center p-3"
                    style={{
                      borderBottom:
                        index < removableMembers.length - 1
                          ? '1px solid rgba(0,0,0,0.05)'
                          : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      background: selectedMembersToRemove.includes(member.id)
                        ? 'linear-gradient(135deg, #ffe6e6 0%, #ffcccc 100%)'
                        : 'transparent',
                    }}
                    onClick={() => handleToggleMemberForRemoval(member.id)}
                  >
                    <div className="form-check me-3">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={selectedMembersToRemove.includes(member.id)}
                        onChange={() => handleToggleMemberForRemoval(member.id)}
                        style={{
                          transform: 'scale(1.2)',
                          accentColor: '#dc3545',
                        }}
                      />
                    </div>
                    <div className="position-relative me-3">
                      <img
                        src={member.profilePicture || ImagePath.chat_profile}
                        alt={member.name}
                        className="rounded-circle"
                        style={{
                          width: '45px',
                          height: '45px',
                          objectFit: 'cover',
                          border: '2px solid rgba(220, 53, 69, 0.2)',
                        }}
                        onError={(
                          e: React.SyntheticEvent<HTMLImageElement>
                        ) => {
                          e.currentTarget.src = ImagePath.chat_profile;
                        }}
                      />
                    </div>
                    <div className="flex-grow-1">
                      <div
                        className="fw-medium mb-1"
                        style={{
                          color: '#2c3e50',
                          fontSize: '14px',
                        }}
                      >
                        {member.name}
                      </div>
                      <div className="d-flex align-items-center">
                        <Badge
                          style={{
                            background:
                              member.role === 'Admin'
                                ? 'linear-gradient(135deg, #ffc107 0%, #ff8c00 100%)'
                                : 'linear-gradient(135deg, #6c757d 0%, #5a6268 100%)',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '4px 8px',
                            fontSize: '10px',
                            fontWeight: '500',
                            color: 'white',
                          }}
                        >
                          <i
                            className={`fas ${
                              member.role === 'Admin' ? 'fa-crown' : 'fa-user'
                            } me-1`}
                          ></i>
                          {member.role}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h6
                className="mb-0"
                style={{
                  color: '#2c3e50',
                  fontSize: '16px',
                  fontWeight: '600',
                }}
              >
                <i
                  className="fas fa-user-plus me-2"
                  style={{ color: '#6f42c1' }}
                ></i>
                Add New Members
              </h6>
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={() => {
                  setShowAddMembers(false);
                  setSelectedNewMembers([]);
                }}
                style={{
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '12px',
                  fontWeight: '500',
                }}
              >
                <i className="fas fa-arrow-left me-1"></i>
                Back
              </Button>
            </div>

            {availableUsersToAdd.length === 0 ? (
              <div
                className="text-center py-5"
                style={{
                  background:
                    'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                  borderRadius: '12px',
                  border: '1px solid rgba(0,0,0,0.05)',
                }}
              >
                <i
                  className="fas fa-users mb-3"
                  style={{
                    fontSize: '48px',
                    color: '#28a745',
                  }}
                ></i>
                <h6 className="mb-2" style={{ color: '#2c3e50' }}>
                  Group is Complete!
                </h6>
                <p className="text-muted mb-2">
                  All available users ({availableUsers.length}) are already
                  members of this group.
                </p>
                <small className="text-muted">
                  Current group size: {groupData.members.length} members
                </small>
              </div>
            ) : (
              <>
                <div
                  className="mb-4"
                  style={{
                    padding: '16px',
                    background:
                      'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                    borderRadius: '12px',
                    border: '1px solid rgba(0,0,0,0.05)',
                  }}
                >
                  <div className="d-flex align-items-center mb-2">
                    <i
                      className="fas fa-user-plus me-2"
                      style={{ color: '#6f42c1' }}
                    ></i>
                    <small className="text-muted fw-medium">
                      Select users to add to the group (Staff & Clients):
                    </small>
                  </div>
                </div>

                <div
                  style={{
                    maxHeight: '300px',
                    overflowY: 'auto',
                    borderRadius: '12px',
                    border: '1px solid rgba(0,0,0,0.08)',
                    background: '#ffffff',
                  }}
                >
                  {availableUsersToAdd.map((user, index) => (
                    <div
                      key={user.id}
                      className="d-flex align-items-center p-3"
                      style={{
                        cursor: 'pointer',
                        borderBottom:
                          index < availableUsersToAdd.length - 1
                            ? '1px solid rgba(0,0,0,0.04)'
                            : 'none',
                        transition: 'all 0.2s ease',
                        background: selectedNewMembers.includes(user.id)
                          ? 'linear-gradient(135deg, #e8f4fd 0%, #d1ecf1 100%)'
                          : 'transparent',
                      }}
                      onClick={() => handleToggleNewMember(user.id)}
                    >
                      <div className="form-check me-3">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={selectedNewMembers.includes(user.id)}
                          onChange={() => handleToggleNewMember(user.id)}
                          style={{
                            transform: 'scale(1.2)',
                            accentColor: '#6f42c1',
                          }}
                        />
                      </div>
                      <div className="position-relative me-3">
                        <img
                          src={
                            user.profile_picture_url ||
                            user.profilePicture ||
                            ImagePath.chat_profile
                          }
                          alt={user.name || user.full_name}
                          className="rounded-circle"
                          style={{
                            width: '45px',
                            height: '45px',
                            objectFit: 'cover',
                            border: '2px solid rgba(111, 66, 193, 0.2)',
                            transition: 'all 0.2s ease',
                          }}
                          onError={(
                            e: React.SyntheticEvent<HTMLImageElement>
                          ) => {
                            e.currentTarget.src = ImagePath.chat_profile;
                          }}
                        />
                        <div
                          className="position-absolute"
                          style={{
                            bottom: '-2px',
                            right: '-2px',
                            width: '12px',
                            height: '12px',
                            background: '#28a745',
                            borderRadius: '50%',
                            border: '2px solid white',
                          }}
                        ></div>
                      </div>
                      <div className="flex-grow-1">
                        <div
                          className="fw-medium mb-1"
                          style={{
                            color: '#2c3e50',
                            fontSize: '14px',
                          }}
                        >
                          {user.name || user.full_name}
                        </div>
                        <div className="d-flex align-items-center">
                          <i
                            className="fas fa-user-tag me-1"
                            style={{ fontSize: '10px', color: '#6c757d' }}
                          ></i>
                          <small className="text-muted">
                            {user.role || 'User'}
                          </small>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {selectedNewMembers.length > 0 && (
                  <div
                    className="mt-4 p-3"
                    style={{
                      background:
                        'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                      borderRadius: '12px',
                      border: '1px solid rgba(0,0,0,0.05)',
                    }}
                  >
                    <Button
                      onClick={handleAddMembers}
                      disabled={loading}
                      className="w-100"
                      style={{
                        background: loading
                          ? 'linear-gradient(135deg, #6c757d 0%, #5a6268 100%)'
                          : 'linear-gradient(135deg, #6f42c1 0%, #5a2d91 100%)',
                        border: 'none',
                        borderRadius: '10px',
                        padding: '12px 20px',
                        fontSize: '14px',
                        fontWeight: '600',
                        boxShadow: loading
                          ? 'none'
                          : '0 4px 15px rgba(111, 66, 193, 0.3)',
                        transition: 'all 0.3s ease',
                      }}
                    >
                      {loading ? (
                        <div className="d-flex align-items-center justify-content-center">
                          <Spinner
                            as="span"
                            animation="border"
                            size="sm"
                            role="status"
                            aria-hidden="true"
                            className="me-2"
                            style={{ color: 'white' }}
                          />
                          <span>Adding Members...</span>
                        </div>
                      ) : (
                        <div className="d-flex align-items-center justify-content-center">
                          <i className="fas fa-user-plus me-2"></i>
                          <span>
                            Add {selectedNewMembers.length} Member
                            {selectedNewMembers.length > 1 ? 's' : ''}
                          </span>
                        </div>
                      )}
                    </Button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </Modal.Body>

      <Modal.Footer
        style={{
          background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
          borderTop: '1px solid rgba(0,0,0,0.08)',
          borderRadius: '0 0 20px 20px',
          padding: '20px 30px',
        }}
      >
        <Button
          variant="secondary"
          onClick={onHide}
          style={{
            background: 'linear-gradient(135deg, #6c757d 0%, #5a6268 100%)',
            border: 'none',
            borderRadius: '10px',
            padding: '10px 30px',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.3s ease',
            boxShadow: '0 2px 10px rgba(108, 117, 125, 0.2)',
          }}
        >
          <i className="fas fa-times me-2"></i>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default GroupInfoModal;

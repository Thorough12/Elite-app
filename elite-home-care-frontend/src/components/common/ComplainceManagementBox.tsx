import React, { useState } from "react";
import { ImagePath } from "../../theme/ImagePath";
import { FaFile } from "react-icons/fa";
import { Modal } from "react-bootstrap";
import CustomButton from "./CustomButton";
import SubmitedUser from "./SubmitedUser";
import ThreeDots from "./ThreeDots";
import EditFormModal from "./EditFormModal";
import DeleteModal from "../DeleteModal";
import { del } from "../../utils/apiUtils";
import toast from "react-hot-toast";
import { getApiUrl } from "../../config/api";
import { Link } from "react-router-dom";

// Types
type SubmittedUserType = {
  id: number;
  name: string;
  avatar: string;
  role: string;
};

const getValidityText = (validity: string): string => {
  const days = parseInt(validity);

  if (isNaN(days)) return "Custom";

  // Handle common cases
  if (days === 30 || days === 31) return "1 Month";
  if (days === 60) return "2 Months";
  if (days === 90) return "3 Months";
  if (days === 180) return "6 Months";
  if (days === 365 || days === 366) return "1 Year";

  // Calculate years, months, and days
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);
  const remainingDays = days % 30;

  // Build the display string
  let result = "";
  if (years > 0) {
    result += `${years} ${years === 1 ? "Year" : "Years"}`;
  }
  if (months > 0) {
    if (result) result += " ";
    result += `${months} ${months === 1 ? "Month" : "Months"}`;
  }
  if (remainingDays > 0 && years === 0) {
    // Only show days if less than a year
    if (result) result += " ";
    result += `${remainingDays} ${remainingDays === 1 ? "Day" : "Days"}`;
  }

  return result || `${days} Days`;
};

type ComplainceManagementBoxProps = {
  title: string;
  validity?: string; // Make validity optional
  showAvatarStack?: boolean;
  submittedUsers?: SubmittedUserType[];
  onEdit?: () => void;
  onDelete?: () => void;
  showManageButton?: boolean;
  showFooterButton?: boolean;
  manageButtonLabel?: string;
  onManageButtonClick?: () => void;
  formId: string; // Add form ID for API calls
  onSuccess?: () => void; // Callback for successful form submission
  forUser: string; // Specify the user type for the form
  role?: string; // Add role prop to determine user role
};

const ComplainceManagementBox: React.FC<ComplainceManagementBoxProps> = ({
  title,
  validity,
  showAvatarStack = false,
  submittedUsers = [],
  showManageButton = false,
  showFooterButton = false,
  manageButtonLabel = "Open",
  onManageButtonClick,
  formId,
  onSuccess,
  forUser,
  role,
}) => {
  const [modalShow, setModalShow] = useState(false);
  const [editModalShow, setEditModalShow] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sample form data for the edit modal
  const formData = {
    title: title,
    upload_for: forUser,
    frequency: validity || "60", // Default to "60" if validity is not provided
  };

  // Handle delete functionality
  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      const apiUrl = getApiUrl("/agency/upload-form/" + formId); // Use the formId prop to construct the API URL
      const response = await del(apiUrl);

      if (response.isSuccess) {
        setShowDeleteModal(false);
        // Call the onSuccess callback to refresh the list
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (error) {
      console.error("Error deleting form:", error);
      toast.error("An error occurred while deleting the form");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="ss-cm-box">
        <div className="cm-thum">
          <img src={ImagePath.cmThum} alt="cmThum" />
        </div>
        <div className="cm-content">
          <div className="cm-title-wrap_outer">
            <div className="cm-title-wrap">
              <div className="cm-title">
                <FaFile />
                <h6>{title}</h6>
              </div>
              {role && role === "agency" ? (
                <ThreeDots
                  onEdit={() => setEditModalShow(true)}
                  onDelete={() => setShowDeleteModal(true)}
                />
              ) : null}
            </div>
            {/* Conditionally render validity paragraph */}
            {validity && role && role.toLocaleLowerCase() === "agency" ? (
              <p className="validity-p">
                Validity : {getValidityText(validity)}
              </p>
            ) : (
              <p>
                <Link
                  to={`/complainceManagement?id=${formId}`}
                  className="button"
                >
                  Open
                </Link>
              </p>
            )}
          </div>

          {showAvatarStack && submittedUsers.length > 0 && (
            <div className="cm-avatar-stack">
              <p>Successfully submitted the form</p>
              <div className="view_all-wrap d-flex justify-content-between">
                <div className="avatar-stack">
                  {submittedUsers.slice(0, 4).map((user) => (
                    <div className="avatar-stack_inner" key={user.id}>
                      <img src={user.avatar} alt={user.name} />
                    </div>
                  ))}
                  {submittedUsers.length > 4 && (
                    <span className="avatar-stack_inner is-count">
                      +{submittedUsers.length - 4}
                    </span>
                  )}
                </div>
                {showManageButton && (
                  <CustomButton
                    lable={manageButtonLabel}
                    className="btn-inline-arrow"
                    onClick={() => {
                      setModalShow(true);
                      onManageButtonClick?.();
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {showFooterButton && (
            <div className="manage-button">
              <CustomButton
                lable={manageButtonLabel}
                className="button btn-small"
              />
            </div>
          )}
        </div>
      </div>

      <Modal
        show={modalShow}
        onHide={() => setModalShow(false)}
        aria-labelledby="contained-modal-title-vcenter"
        centered
      >
        <Modal.Header closeButton>
          <h3>Successfully submitted the form</h3>
        </Modal.Header>
        <Modal.Body>
          <div className="modal-form-wrap">
            <div className="ss-submited-user-row">
              {submittedUsers.map((user) => (
                <div className="ss-submited_user-item" key={user.id}>
                  <SubmitedUser
                    avatar={user.avatar}
                    name={user.name}
                    role={user.role}
                  />
                </div>
              ))}
            </div>
          </div>
        </Modal.Body>
      </Modal>

      {/* Edit Form Modal */}
      <EditFormModal
        show={editModalShow}
        onHide={() => setEditModalShow(false)}
        formId={formId}
        initialData={formData}
        onSuccess={onSuccess}
      />

      {/* Delete Confirmation Modal */}
      <DeleteModal
        showConfirm={showDeleteModal}
        setShowConfirm={setShowDeleteModal}
        isDeleting={isDeleting}
        handleDelete={handleDelete}
      />
    </>
  );
};

export default ComplainceManagementBox;

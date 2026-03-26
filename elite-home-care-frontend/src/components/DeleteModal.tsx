import { Modal } from "react-bootstrap";
import CustomButton from "./common/CustomButton";

export default function DeleteModal({
  showConfirm,
  setShowConfirm,
  isDeleting,
  handleDelete,
}: {
  showConfirm: boolean;
  setShowConfirm: React.Dispatch<React.SetStateAction<boolean>>;
  isDeleting: boolean;
  handleDelete: () => Promise<void>;
}) {
  return (
    <Modal
      show={showConfirm}
      onHide={() => setShowConfirm(false)}
      centered
      className="custom-modal"
    >
      <Modal.Body>
        <div className="modal-body-w">
          <div style={{ textAlign: "center", fontSize: 64, color: "#18cf4f" }}>
            <span role="img" aria-label="confirm">
              <svg
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#18cf4f"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="#18cf4f"
                  strokeWidth="2"
                  fill="#eafaf1"
                />
                <path
                  d="M8 12l2 2l4-4"
                  stroke="#18cf4f"
                  strokeWidth="2"
                  fill="none"
                />
              </svg>
            </span>
          </div>
          <h3>Are you sure?</h3>
          <p>Do you want to delete this record?</p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
            <CustomButton
              lable="Cancel"
              className="btn-border"
              onClick={() => !isDeleting && setShowConfirm(false)}
              disabled={isDeleting}
            />
            <CustomButton
              lable={isDeleting ? "Deleting..." : "Delete"}
              className="btn-red"
              onClick={handleDelete}
              disabled={isDeleting}
            />
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
}

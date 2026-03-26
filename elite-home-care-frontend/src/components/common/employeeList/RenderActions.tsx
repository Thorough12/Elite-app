/* eslint-disable @typescript-eslint/no-explicit-any */
import { LuPencil } from "react-icons/lu";
import { RiDeleteBin6Line } from "react-icons/ri";
import { del } from "../../../utils/apiUtils";
import { getApiUrl, ENDPOINTS } from "../../../config/api";
import React, { useState } from "react";
import Modal from "react-bootstrap/Modal";
import CustomButton from "../CustomButton";

interface RenderActionsProps {
  row: any;
  mutate?: () => void;
  onEdit?: (row: any) => void;
}

const RenderActions: React.FC<RenderActionsProps> = ({
  row,
  mutate,
  onEdit,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    const res = await del(
      getApiUrl(ENDPOINTS.AGENCY.DELETE_TASK) + `/${row.id}`
    );
    setIsDeleting(false);
    setShowConfirm(false);
    if (res.isSuccess && mutate) {
      mutate();
    }
  };

  return (
    <>
      <ul className="tbl-btn-wrap d-flex gap-2 list-unstyled m-0">
        <li className="pr-edit" style={{ cursor: "pointer" }}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit && onEdit(row)}
            title="Edit"
            style={{
              background: "none",
              border: "none",
              padding: 0,
              cursor: "pointer",
            }}
          >
            <LuPencil />
          </button>
        </li>
        <li className="delete" style={{ cursor: "pointer" }}>
          <RiDeleteBin6Line onClick={() => setShowConfirm(true)} />
        </li>
      </ul>
      <Modal
        show={showConfirm}
        onHide={() => setShowConfirm(false)}
        centered
        className="custom-modal"
      >
        <Modal.Body>
          <div className="modal-body-w">
            <div
              style={{ textAlign: "center", fontSize: 64, color: "#18cf4f" }}
            >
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
    </>
  );
};

export default RenderActions;

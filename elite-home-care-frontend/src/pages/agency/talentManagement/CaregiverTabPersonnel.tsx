/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState, useRef } from "react";
import CustomButton from "../../../components/common/CustomButton";
import { FaFilePdf, FaFileWord, FaFileImage, FaTrash } from "react-icons/fa";
import { getApiUrl } from "../../../config/api";
import { get, del } from "../../../utils/apiUtils";
import DocumentUploadModal from "../../../components/caregivers/DocumentUploadModal";
import { useParams } from "react-router-dom";
import { Modal } from "react-bootstrap";
import toast from "react-hot-toast";

const getExt = (filename: string) =>
  filename.split(".").pop()?.toLowerCase() || "";

const renderPreview = (doc: any) => {
  const ext = getExt(doc.document_url || doc.document_name);
  const url = doc.document_url || doc.url;
  if (["jpg", "jpeg", "png", "gif"].includes(ext)) {
    return (
      <img
        src={url}
        alt={doc.document_name}
        user-list
        style={{ maxWidth: "100%", maxHeight: 400 }}
      />
    );
  }
  if (ext === "pdf") {
    return (
      <iframe
        src={url}
        title={doc.document_name}
        style={{ width: "100%", height: 400, border: 0 }}
      />
    );
  }
  // For doc/docx/others, just show a message
  return (
    <div style={{ padding: 20 }}>
      Preview not available. Please download to view this file.
    </div>
  );
};
// Helper to get file type and icon
const getFileTypeIcon = (filename: string) => {
  const ext = filename.split(".").pop()?.toLowerCase();
  const themeColor = "var(--primary-color)";
  const iconStyle = {
    fontSize: 48,
    color: themeColor,
    display: "block",
    marginLeft: 0,
  };
  if (["jpg", "jpeg", "png", "gif"].includes(ext || "")) {
    return <FaFileImage style={iconStyle} />;
  }
  if (["pdf"].includes(ext || "")) {
    return <FaFilePdf style={iconStyle} />;
  }
  if (["doc", "docx"].includes(ext || "")) {
    return <FaFileWord style={iconStyle} />;
  }
  // Default generic file icon
  return <FaFileImage style={iconStyle} />;
};

interface CaregiverTabPersonnelProps {
  setModalShow: (show: boolean) => void;
  folders: any[];
  foldersLoading: boolean;
  onFolderDeleted?: () => void;
}

const CaregiverTabPersonnel: React.FC<CaregiverTabPersonnelProps> = ({
  setModalShow,
  folders,
  foldersLoading,
  onFolderDeleted,
}) => {
  const [previewFile, setPreviewFile] = useState<any | null>(null);
  const [previewDoc, setPreviewDoc] = useState<boolean>(false);
  const [uploadedDoc, setUploadedDoc] = useState<boolean>(false);
  const [selectedid, setSelectedid] = useState<string | null>(null);
  const [selectedname, setSelectedName] = useState<string | null>(null);
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [deletingFolderId, setDeletingFolderId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [folderToDelete, setFolderToDelete] = useState<any | null>(null);

  const { id } = useParams();

  const userid = id;

  // Use a ref to track the current request
  const currentRequestRef = useRef<AbortController | null>(null);

  const getFiles = async () => {
    // Abort any ongoing requests
    if (currentRequestRef.current) {
      currentRequestRef.current.abort();
    }

    // Create a new abort controller for this request
    const abortController = new AbortController();
    currentRequestRef.current = abortController;

    setLoading(true);
    // Clear docs first to prevent showing old data
    setDocs([]);

    try {
      const url = getApiUrl(
        `/agency/category/personal/folder/${selectedid}?user_id=${userid}&page=1&page_size=100000000`
      );
      const response = await get(url);

      // Only update state if this is still the current request
      if (currentRequestRef.current === abortController) {
        setDocs(response?.data?.data?.documents || []);
        setLoading(false);
      }
    } catch (error: any) {
      // Ignore aborted requests
      if (error?.name !== "AbortError") {
        console.error("Error fetching documents:", error);
        setLoading(false);
      }
    } finally {
      // Clear the reference if this is the current request
      if (currentRequestRef.current === abortController) {
        currentRequestRef.current = null;
      }
    }
  };

  useEffect(() => {
    if (previewDoc) {
      // Reset docs when entering preview mode
      setDocs([]);
      getFiles();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewDoc]);

  // Delete folder handler
  const handleDeleteFolder = async () => {
    if (!folderToDelete?.id) return;

    setDeletingFolderId(folderToDelete.id);

    try {
      const deleteUrl = getApiUrl(
        `/agency/category/personal/folder/${folderToDelete.id}`
      );
      const response = await del(deleteUrl);

      if (response.isSuccess) {
        // Toast is already handled by API utility for success responses
        setShowDeleteConfirm(false);
        setFolderToDelete(null);
        // Call the callback to refresh folders
        if (onFolderDeleted) {
          onFolderDeleted();
        }
      } else {
        toast.error(response.error || "Failed to delete folder");
      }
    } catch (error) {
      console.error("Error deleting folder:", error);
      toast.error("An error occurred while deleting the folder");
    } finally {
      setDeletingFolderId(null);
    }
  };

  // Confirm delete
  const confirmDeleteFolder = (folder: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setFolderToDelete(folder);
    setShowDeleteConfirm(true);
  };

  return (
    <>
      {!previewDoc ? (
        <>
          <div className="dashboard-title has-button">
            <h2 className="h3">Personnel Records</h2>
            <CustomButton
              lable="Add Folder"
              onClick={() => {
                setModalShow(true);
              }}
            />
          </div>
          <div className="row mb-20m">
            {foldersLoading ? (
              <div className="no-record">
                <div className="loading-indicator">Loading folders...</div>
              </div>
            ) : folders?.length > 0 ? (
              folders?.map((doc: any) => {
                return (
                  <div className="col-lg-3 col-md-6" key={doc.id}>
                    <div
                      className="pr-download-box"
                      style={{ cursor: "pointer", position: "relative" }}
                      onClick={() => {
                        setPreviewDoc(true);
                        setSelectedid(doc.id);
                        setSelectedName(doc.name);
                      }}
                    >
                      <div className="pr-download-inner">
                        <div
                          className="pr-pdf-icon"
                          style={{ textAlign: "left" }}
                        >
                          {getFileTypeIcon("static.pdf")}
                        </div>
                        <h6>{doc.name}</h6>
                      </div>
                      <button
                        className="btn btn-sm btn-danger"
                        style={{
                          position: "absolute",
                          top: "8px",
                          right: "8px",
                          borderRadius: "50%",
                          width: "36px",
                          height: "36px",
                          padding: "0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          border: "none",
                          backgroundColor: "#dc3545",
                          color: "white",
                        }}
                        onClick={(e) => confirmDeleteFolder(doc, e)}
                        title="Delete folder"
                      >
                        <FaTrash size={16} />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="no-record">No Folders Found!</div>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="dashboard-title has-button">
            <h2 className="h3">Personnel Records - {selectedname}</h2>
            <p>
              <CustomButton
                lable="Go Back"
                onClick={() => {
                  setPreviewDoc(false);
                }}
                className="mx-2"
              />
              <CustomButton
                lable="Upload"
                onClick={() => {
                  setUploadedDoc(true);
                }}
              />
            </p>
          </div>
          <div className="row mb-20m">
            {docs.length > 0 &&
              docs?.map((doc: any) => {
                return (
                  <div className="col-lg-3 col-md-6" key={doc.id}>
                    <div
                      className="pr-download-box"
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setPreviewFile(doc);
                      }}
                    >
                      <div className="pr-download-inner">
                        <div
                          className="pr-pdf-icon"
                          style={{ textAlign: "left" }}
                        >
                          {getFileTypeIcon(doc.document_url)}
                        </div>
                        <h6>{doc.document_name}</h6>
                        <p>{`${doc.document_size} MB`}</p>
                      </div>
                    </div>
                  </div>
                );
              })}

            {docs.length === 0 && (
              <div className="no-record">
                {loading ? "Loading..." : "No Documents Found!"}
              </div>
            )}
          </div>
        </>
      )}

      <Modal
        show={!!previewFile}
        onHide={() => setPreviewFile(null)}
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Preview: {previewFile?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>{previewFile && renderPreview(previewFile)}</Modal.Body>
        <Modal.Footer>
          {previewFile && (
            <CustomButton
              className="btn-sm"
              onClick={async () => {
                const url = previewFile.document_url || previewFile.url;
                const name =
                  previewFile.document_name || previewFile.name || "download";
                try {
                  // Use backend endpoint to proxy the download (avoids CORS issues)
                  const apiUrl = getApiUrl(`/agency/download-file`);
                  const response = await fetch(apiUrl, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ file_url: url }),
                  });

                  if (!response.ok) {
                    throw new Error("Failed to download file from server");
                  }

                  const blob = await response.blob();
                  // console.log(`Fetched file for download: ${name}`);
                  const blobUrl = window.URL.createObjectURL(blob);
                  // console.log(`Initiating download for: ${name}`);
                  const a = document.createElement("a");
                  a.href = blobUrl;
                  a.download = name;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  window.URL.revokeObjectURL(blobUrl);
                } catch (error) {
                  console.error("Download error:", error);
                  toast.error("Failed to download file.");
                }
              }}
              lable="Download"
            />
          )}
          {/* <CustomButton
            lable="Close"
            className="btn-sm"
            onClick={() => setPreviewFile(null)}
          /> */}
        </Modal.Footer>
      </Modal>

      <Modal
        show={showDeleteConfirm}
        onHide={() => {
          setShowDeleteConfirm(false);
          setFolderToDelete(null);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete the folder "<strong>{folderToDelete?.name}</strong>"? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <CustomButton
            lable="Cancel"
            className="btn-secondary"
            onClick={() => {
              setShowDeleteConfirm(false);
              setFolderToDelete(null);
            }}
          />
          <CustomButton
            lable={deletingFolderId === folderToDelete?.id ? "Deleting..." : "Delete"}
            className="btn-danger"
            onClick={handleDeleteFolder}
            disabled={deletingFolderId === folderToDelete?.id}
          />
        </Modal.Footer>
      </Modal>

      <DocumentUploadModal
        show={uploadedDoc}
        onHide={() => setUploadedDoc(false)}
        userId={userid || ""}
        docType="Personal"
        key={`personal-${userid}`}
        url={`/agency/category/personal/folder/${selectedid}?user_id=${userid}`}
        mutate={getFiles}
      />
    </>
  );
};

export default CaregiverTabPersonnel;

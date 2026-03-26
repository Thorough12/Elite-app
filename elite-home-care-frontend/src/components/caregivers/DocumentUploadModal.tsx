import React from 'react';
import Modal from 'react-bootstrap/Modal';
import toast from 'react-hot-toast';
import { ImagePath } from '../../theme/ImagePath';
import CustomButton from '../common/CustomButton';
import { useDocumentUpload } from './useDocumentUpload';

interface DocumentUploadModalProps {
  show: boolean;
  onHide: () => void;
  userId?: string;
  docType?: 'Personal' | 'Health' | 'Records' | 'Assessments';
  mutate?: () => void;
  url: string; // URL for the API endpoint
}

const DocumentUploadModal: React.FC<DocumentUploadModalProps> = ({
  show,
  onHide,
  userId,
  docType = 'Personal',
  mutate,
  url,
}) => {
  const {
    fileInputRef,
    selectedFile,
    uploading,
    fileInfo,
    setSelectedFile,
    setFileInfo,
    setError,
    handleFileChange: baseHandleFileChange,
    handleUpload,
    handleSaveDocument,
  } = useDocumentUpload(url, userId, docType);

  // Allowed file extensions
  const allowedExts = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'gif'];

  // Custom file change handler with extension validation
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!ext || !allowedExts.includes(ext)) {
        toast.error(
          'Invalid file type. Allowed: PDF, DOC, DOCX, JPG, JPEG, PNG, GIF.'
        );
        e.target.value = '';
        return;
      }
    }
    baseHandleFileChange(e);
  };

  // Save and close modal after successful save
  const handleSaveAndClose = () => {
    handleSaveDocument(handleClose, mutate);
  };

  // When modal closes, reset state
  const handleClose = () => {
    setSelectedFile(null);
    setFileInfo(null);
    setError(null);
    onHide();
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      aria-labelledby="contained-modal-title-vcenter"
      centered
    >
      <Modal.Header closeButton>
        <h3>Upload Document</h3>
      </Modal.Header>
      <Modal.Body>
        <div className="modal-form-wrap">
          <div className="form-group position-relative">
            <div className="ss-upload-wrapper">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                disabled={uploading}
                accept=".pdf, .doc, .docx, .jpg, .jpeg, .png, .gif"
              />
              <img src={ImagePath.docUpload} alt="docUpload" />
              <p>Click or drop a picture here</p>
            </div>
          </div>
          {selectedFile && !fileInfo && (
            <>
              <div className="mb-2">
                <strong>Selected file:</strong> {selectedFile.name} <br />
                <strong>Size:</strong>{' '}
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </div>
              <CustomButton
                lable={uploading ? 'Uploading...' : 'Upload'}
                className="ss-btn-full"
                onClick={handleUpload}
                disabled={uploading}
              />
            </>
          )}
          {fileInfo && (
            <>
              <div className="mb-2">
                <strong>File:</strong> {fileInfo.name} <br />
                <strong>Size:</strong> {fileInfo.size} MB
              </div>
              <CustomButton
                lable={uploading ? 'Saving...' : 'Save Document'}
                className="ss-btn-full"
                onClick={handleSaveAndClose}
                disabled={uploading}
              />
            </>
          )}
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default DocumentUploadModal;

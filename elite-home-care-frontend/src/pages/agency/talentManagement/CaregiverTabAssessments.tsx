/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useRef, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import toast from 'react-hot-toast';
import { FaFileImage, FaFilePdf, FaFileWord } from 'react-icons/fa';
import { useParams } from 'react-router-dom';
import DocumentUploadModal from '../../../components/caregivers/DocumentUploadModal';
import CustomButton from '../../../components/common/CustomButton';
import { getApiUrl } from '../../../config/api';
import { get } from '../../../utils/apiUtils';

// Helper to get file type and icon
const getFileTypeIcon = (filename: string) => {
  const ext = filename.split('.').pop()?.toLowerCase();
  const themeColor = 'var(--primary-color)';
  const iconStyle = {
    fontSize: 48,
    color: themeColor,
    display: 'block',
    marginLeft: 0,
  };
  if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || '')) {
    return <FaFileImage style={iconStyle} />;
  }
  if (['pdf'].includes(ext || '')) {
    return <FaFilePdf style={iconStyle} />;
  }
  if (['doc', 'docx'].includes(ext || '')) {
    return <FaFileWord style={iconStyle} />;
  }
  // Default generic file icon
  return <FaFileImage style={iconStyle} />;
};

interface CaregiverTabAssessmentsProps {
  setModalShow: (show: boolean) => void;
  folders: any[];
  foldersLoading: boolean;
}

const CaregiverTabAssessments: React.FC<CaregiverTabAssessmentsProps> = ({
  setModalShow,
  folders,
  foldersLoading,
}) => {
  const [previewFolder, setPreviewFolder] = useState<boolean>(false);
  const [uploadedDoc, setUploadedDoc] = useState<boolean>(false);
  const [selectedid, setSelectedid] = useState<string | null>(null);
  const [selectedname, setSelectedname] = useState<string | null>(null);
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [previewFile, setPreviewFile] = useState<any | null>(null);

  const { id } = useParams();

  const userid = id;

  // Helper to get file extension
  const getExt = (filename: string) =>
    filename.split('.').pop()?.toLowerCase() || '';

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
        `/agency/category/assessments/folder/${selectedid}?user_id=${userid}&page=1&page_size=100000000`
      );
      const response = await get(url);

      // Only update state if this is still the current request
      if (currentRequestRef.current === abortController) {
        setDocs(response?.data?.data?.documents || []);
        setLoading(false);
      }
    } catch (error: any) {
      // Ignore aborted requests
      if (error?.name !== 'AbortError') {
        console.error('Error fetching documents:', error);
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
    if (previewFolder) {
      // Reset docs when entering preview mode
      setDocs([]);
      getFiles();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewFolder]);

  // Helper to render preview content
  const renderPreview = (doc: any) => {
    const ext = getExt(doc.document_url || doc.url || doc.name);
    const url = doc.document_url || doc.url;

    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) {
      return (
        <img
          src={url}
          alt={doc.document_name || doc.name}
          style={{ maxWidth: '100%', maxHeight: 400 }}
        />
      );
    }
    if (ext === 'pdf') {
      return (
        <iframe
          src={url}
          title={doc.document_name || doc.name}
          style={{ width: '100%', height: 400, border: 0 }}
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

  return (
    <>
      {!previewFolder ? (
        <>
          <div className="dashboard-title has-button">
            <h2 className="h3">Assessment Records</h2>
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
            ) : folders && folders.length > 0 ? (
              folders?.map((doc: any) => {
                return (
                  <div className="col-lg-3 col-md-6" key={doc.id}>
                    <div
                      className="pr-download-box"
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        setPreviewFolder(true);
                        setSelectedid(doc.id);
                        setSelectedname(doc.name);
                      }}
                    >
                      <div className="pr-download-inner">
                        <div
                          className="pr-pdf-icon"
                          style={{ textAlign: 'left' }}
                        >
                          {getFileTypeIcon('static.pdf')}
                        </div>
                        <h6>{doc.name}</h6>
                      </div>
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
            <h2 className="h3">Assessment Records - {selectedname}</h2>
            <p>
              <CustomButton
                lable="Go Back"
                onClick={() => {
                  setPreviewFolder(false);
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
                      style={{ cursor: 'pointer' }}
                      onClick={() => setPreviewFile(doc)}
                    >
                      <div className="pr-download-inner">
                        <div
                          className="pr-pdf-icon"
                          style={{ textAlign: 'left' }}
                        >
                          {getFileTypeIcon(doc.document_url || 'file')}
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
                {loading ? 'Loading...' : 'No Documents Found!'}
              </div>
            )}
          </div>
        </>
      )}

      {/* Preview Modal */}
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
                  previewFile.document_name || previewFile.name || 'download';
                try {
                  const response = await fetch(url, { mode: 'cors' });
                  const blob = await response.blob();
                  const blobUrl = window.URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = blobUrl;
                  a.download = name;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  window.URL.revokeObjectURL(blobUrl);
                } catch {
                  toast.error('Failed to download file.');
                }
              }}
              lable="Download"
            />
          )}
          <CustomButton
            lable="Close"
            className="btn-sm"
            onClick={() => setPreviewFile(null)}
          />
        </Modal.Footer>
      </Modal>

      <DocumentUploadModal
        show={uploadedDoc}
        onHide={() => setUploadedDoc(false)}
        userId={userid || ''}
        docType="Assessments"
        key={`assessments-${userid}`}
        url={`/agency/category/assessments/folder/${selectedid}?user_id=${userid}`}
        mutate={getFiles}
      />
    </>
  );
};

export default CaregiverTabAssessments;

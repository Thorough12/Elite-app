import React, { useState, useCallback, useRef, useEffect } from "react";
import { Modal } from "react-bootstrap";
import CustomButton from "./CustomButton";
import { post } from "../../utils/apiUtils";
import { ENDPOINTS, getApiUrl } from "../../config/api";

// CSS for drag and drop functionality
const dragDropStyle = `
  .image-uploader {
    text-align: center;
  }

  .upload-area {
    border: 2px dashed #9667e0;
    padding: 30px;
    border-radius: 15px;
    background-color: #F5F3F9;
    cursor: pointer;
    transition: all 0.3s ease;
    margin-bottom: 20px;
  }

  .upload-area.drag-active {
    background-color: #ECE0FE;
    border-color: #743CD1;
  }

  .upload-icon {
    width: 60px;
    height: 60px;
    margin-bottom: 10px;
  }

  .upload-text {
    font-size: 16px;
    color: #504E56;
    margin-bottom: 5px;
  }

  .upload-hint {
    font-size: 14px;
    color: #78718E;
    margin-bottom: 0;
  }

  .preview-container {
    margin-top: 20px;
    position: relative;
  }

  .preview-image {
    max-width: 100%;
    max-height: 250px;
    border-radius: 10px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  .remove-preview {
    position: absolute;
    top: -10px;
    right: -10px;
    background-color: #fff;
    border: 1px solid #e9e5f3;
    border-radius: 50%;
    width: 25px;
    height: 25px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
    color: #9667e0;
    font-size: 18px;
    line-height: 1;
  }
`;

interface ImageUploaderProps {
  show: boolean;
  onHide: () => void;
  onImageUploaded: (imageUrl: string) => void;
}

interface UploadResponseData {
  image_url: string;
}

interface UploadResponse {
  sucess: boolean; // Note the typo in 'sucess' matches the API response
  message: string;
  data: UploadResponseData;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  show,
  onHide,
  onImageUploaded,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up object URLs when component unmounts or when preview changes
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Reset state when modal is closed
  useEffect(() => {
    if (!show) {
      setSelectedFile(null);
      setPreviewUrl(null);
      setErrorMessage(null);
      setDragActive(false);
    }
  }, [show]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    // Check if file is an image
    if (!file.type.match("image.*")) {
      setErrorMessage("Please select an image file (JPEG, PNG, etc.)");
      return;
    }

    // Check file size (limit to 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("File is too large. Maximum size is 5MB.");
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);

    // Create a preview URL
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const uploadImage = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setErrorMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      // Adding headers configuration to prevent application/json Content-Type
      const response = await post<UploadResponse>(
        getApiUrl(ENDPOINTS.FILE.UPLOAD),
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.isSuccess && response.data) {
        // Check if data has the expected structure
        if (response.data.data && response.data.data.image_url) {
          onImageUploaded(response.data.data.image_url);
          onHide();
        } else {
          setErrorMessage("Invalid response format from server");
        }
      } else {
        setErrorMessage(response.error || "Failed to upload image");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      setErrorMessage("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <Modal show={show} onHide={onHide} centered>
        <Modal.Header closeButton>
          <h3>Upload Profile Picture</h3>
        </Modal.Header>
        <Modal.Body>
          <div className="modal-row modal-form-wrap">
            <div className="image-uploader">
              <div
                className={`upload-area ${dragActive ? "drag-active" : ""}`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={handleClick}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleChange}
                />
                {!previewUrl ? (
                  <>
                    <img
                      src="/assets/images/imageUpload2.svg"
                      alt="Upload"
                      className="upload-icon"
                    />
                    <p className="upload-text">Click or drop an image here</p>
                    <p className="upload-hint">PNG, JPG or JPEG (max. 5MB)</p>
                  </>
                ) : (
                  <div className="preview-container">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="preview-image"
                    />
                    <div
                      className="remove-preview"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeSelectedFile();
                      }}
                    >
                      ×
                    </div>
                  </div>
                )}
              </div>

              {errorMessage && (
                <div className="text-danger mb-3">{errorMessage}</div>
              )}

              <CustomButton
                lable={isUploading ? "Uploading..." : "Upload Image"}
                className="w-100"
                onClick={uploadImage}
                disabled={!selectedFile || isUploading}
                isSubmitting={isUploading}
              />
            </div>
          </div>
        </Modal.Body>
      </Modal>
      <style>{dragDropStyle}</style>
    </>
  );
};

export default ImageUploader;

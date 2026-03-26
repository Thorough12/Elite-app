import { useFormik } from 'formik';
import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import toast from 'react-hot-toast';
import * as Yup from 'yup';
import { ENDPOINTS, getApiUrl } from '../../config/api';
import { ImagePath } from '../../theme/ImagePath';
import { post } from '../../utils/apiUtils';
import CustomButton from './CustomButton';
import InputField from './InputField';

interface AddVideoModalProps {
  show: boolean;
  onHide: () => void;
  courseId: string;
  mutate?: () => void;
}

interface VideoFormData {
  title: string;
  description: string;
  video_url: string;
  duration?: string;
}

const validationSchema = Yup.object({
  title: Yup.string().required('Title is required'),
  description: Yup.string().required('Description is required'),
  video_url: Yup.string().required('Video file is required'),
});

const AddVideoModal: React.FC<AddVideoModalProps> = ({
  show,
  onHide,
  courseId,
  mutate,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const formik = useFormik<VideoFormData>({
    initialValues: {
      title: '',
      description: '',
      video_url: '',
      duration: '',
    },
    validationSchema,
    onSubmit: async values => {
      setIsSubmitting(true);
      try {
        const videoData = {
          course_id: courseId,
          title: values.title,
          description: values.description,
          video_url: values.video_url,
          ...(values.duration && { duration: values.duration }),
        };

        const response = await post(
          getApiUrl(ENDPOINTS.AGENCY.COURSES.ADD_VIDEO),
          videoData
        );

        if (response.isSuccess) {
          handleClose();
          if (mutate) mutate();
        } else {
          toast.error('Failed to add video. Please try again.');
        }
      } catch (error) {
        console.error('Error adding video:', error);
        toast.error('An error occurred while adding the video.');
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const handleClose = () => {
    formik.resetForm();
    setSelectedFile(null);
    setUploading(false);
    setDragOver(false);
    onHide();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type - only allow video files
      if (!file.type.startsWith('video/')) {
        toast.error('Please select a video file (MP4, AVI, MOV, etc.)');
        e.target.value = '';
        return;
      }

      // Check file size (limit to 100MB for videos)
      if (file.size > 100 * 1024 * 1024) {
        toast.error('File is too large. Maximum size is 100MB.');
        e.target.value = '';
        return;
      }

      setSelectedFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('video/')) {
      setSelectedFile(file);
    } else {
      toast.error('Please drop a video file');
    }
  };

  const uploadVideo = async () => {
    if (!selectedFile) {
      toast.error('Please select a video file first');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await post(
        getApiUrl('/core/upload-training-video'),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response) {
        const videoUrl = response.data.data.video_url;
        formik.setFieldValue('video_url', videoUrl);
      }
    } catch (error) {
      console.error('Error uploading video:', error);
      toast.error('Failed to upload video. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    formik.setFieldValue('video_url', '');
  };

  return (
    <Modal show={show} onHide={handleClose} centered size="lg">
      <Modal.Header closeButton>
        <h3>Add New Video</h3>
      </Modal.Header>
      <Modal.Body>
        <div className="modal-form-wrap">
          <form onSubmit={formik.handleSubmit}>
            <div className="row">
              <div className="col-md-12">
                <InputField
                  type="text"
                  placeholder="Enter video title"
                  value={formik.values.title}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  id="title"
                  name="title"
                  label="Video Title"
                  className="form-control no-icon"
                  errorMsg={
                    formik.touched.title && formik.errors.title
                      ? formik.errors.title
                      : undefined
                  }
                />
              </div>

              <div className="col-md-12">
                <div className="form-group position-relative">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formik.values.description}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={`form-control ${
                      formik.touched.description && formik.errors.description
                        ? 'is-invalid'
                        : ''
                    }`}
                    placeholder="Enter video description"
                    rows={3}
                  />
                  {formik.touched.description && formik.errors.description && (
                    <div className="invalid-feedback d-block">
                      {formik.errors.description}
                    </div>
                  )}
                </div>
              </div>

              <div className="col-md-12">
                <div className="form-group position-relative">
                  <label>Upload Video</label>
                  <div
                    className={`ss-upload-wrapper ${
                      dragOver ? 'drag-over' : ''
                    } ${selectedFile ? 'has-file' : ''}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() =>
                      document.getElementById('video-input')?.click()
                    }
                    style={{
                      border: '2px dashed #ddd',
                      borderRadius: '8px',
                      padding: '40px 20px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      backgroundColor: dragOver
                        ? '#f8f9fa'
                        : selectedFile
                        ? '#e8f5e9'
                        : '#fafafa',
                      borderColor: dragOver
                        ? '#007bff'
                        : selectedFile
                        ? '#28a745'
                        : '#ddd',
                    }}
                  >
                    <input
                      type="file"
                      id="video-input"
                      accept="video/*"
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                    />
                    {selectedFile ? (
                      <div>
                        <div style={{ fontSize: '24px', marginBottom: '8px' }}>
                          🎥
                        </div>
                        <p
                          style={{
                            margin: 0,
                            color: '#28a745',
                            fontWeight: '500',
                          }}
                        >
                          {selectedFile.name}
                        </p>
                        <p
                          style={{
                            margin: '4px 0 0',
                            fontSize: '12px',
                            color: '#6c757d',
                          }}
                        >
                          Click to change file
                        </p>
                        <div style={{ marginTop: '10px' }}>
                          <CustomButton
                            lable="Remove File"
                            className="btn-sm btn-outline-danger"
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              removeSelectedFile();
                            }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <img src={ImagePath.videoUpload} alt="videoUpload" />
                        <p style={{ margin: 0, fontWeight: '500' }}>
                          Click or drop a video here
                        </p>
                        <p
                          style={{
                            margin: '4px 0 0',
                            fontSize: '12px',
                            color: '#6c757d',
                          }}
                        >
                          Supports MP4, AVI, MOV up to 100MB
                        </p>
                      </div>
                    )}
                  </div>
                  {formik.touched.video_url && formik.errors.video_url && (
                    <div className="invalid-feedback d-block">
                      {formik.errors.video_url}
                    </div>
                  )}
                </div>

                {selectedFile && !formik.values.video_url && (
                  <div className="mt-3">
                    <CustomButton
                      lable={uploading ? 'Uploading...' : 'Upload Video'}
                      className="btn-primary"
                      type="button"
                      onClick={uploadVideo}
                      disabled={uploading}
                      isSubmitting={uploading}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 d-flex justify-content-end gap-2">
              <CustomButton
                lable="Cancel"
                className="btn-secondary"
                type="button"
                onClick={handleClose}
              />
              <CustomButton
                lable={isSubmitting ? 'Adding...' : 'Add Video'}
                className="btn-primary"
                type="submit"
                disabled={isSubmitting || !formik.values.video_url}
                isSubmitting={isSubmitting}
              />
            </div>
          </form>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default AddVideoModal;

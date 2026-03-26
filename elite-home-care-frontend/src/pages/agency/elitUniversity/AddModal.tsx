/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { Modal } from 'react-bootstrap';
import useSWR from 'swr';
import CustomButton from '../../../components/common/CustomButton';
import InputField from '../../../components/common/InputField';
import { getApiUrl } from '../../../config/api';
import { fetcher } from '../../../hooks/useEmployees';
import { post } from '../../../utils/apiUtils';

export default function AddModal({ modalShow, setModalShow, mutate }: any) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    banner_url: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data } = useSWR(
    `${getApiUrl('/agency/course-category-dropdown')}`,
    fetcher
  );

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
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
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
    }
  };

  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    // Adding headers configuration to prevent application/json Content-Type
    const response = await post(getApiUrl('/core/upload-file'), formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response?.data?.data?.image_url; // Adjust based on your API response structure
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let bannerUrl = '';

      // Upload file if selected
      if (selectedFile) {
        bannerUrl = await uploadFile(selectedFile);
      }

      const courseData = {
        category: formData.category,
        name: formData.name,
        description: formData.description,
        banner_url: bannerUrl,
      };

      const response = await post(`${getApiUrl('/agency/course')}`, courseData);

      if (response) {
        // Reset form and close modal
        setFormData({
          name: '',
          description: '',
          category: '',
          banner_url: '',
        });
        setSelectedFile(null);
        setModalShow(false);
        mutate(); // Refetch data after successful creation
        // You might want to trigger a refetch of courses here
      } else {
        console.error('Failed to create course');
      }
    } catch (error) {
      console.error('Error creating course:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  console.log(data?.data);

  return (
    <Modal
      show={modalShow}
      onHide={() => setModalShow(false)}
      aria-labelledby="contained-modal-title-vcenter"
      centered
    >
      <Modal.Header closeButton>
        <h3>Add New Course</h3>
      </Modal.Header>
      <Modal.Body>
        <form onSubmit={handleSubmit} className="modal-form-wrap">
          <InputField
            type="text"
            placeholder="Enter name"
            id="name"
            name="name"
            label="Course Name"
            value={formData.name}
            onChange={handleInputChange}
            className="form-control no-icon"
            required
          />
          <div className="form-group position-relative">
            <label>Description</label>
            <textarea
              name="description"
              id="description"
              className="form-control"
              placeholder="Enter description"
              value={formData.description}
              onChange={handleInputChange}
              required
            ></textarea>
          </div>

          <div className="form-group position-relative">
            <label>Category</label>
            <select
              className="form-select"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              required
            >
              <option value="">Select Category</option>
              {data?.data?.map((category: any) => (
                <option key={category.id} value={category.id}>
                  {category.course_category}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group position-relative">
            <label>Upload Thumbnail</label>
            <div
              className={`ss-upload-wrapper ${dragOver ? 'drag-over' : ''} ${
                selectedFile ? 'has-file' : ''
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() =>
                document.getElementById('thumbnail-input')?.click()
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
                id="thumbnail-input"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              {selectedFile ? (
                <div>
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>✓</div>
                  <p style={{ margin: 0, color: '#28a745', fontWeight: '500' }}>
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
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>
                    📁
                  </div>
                  <p style={{ margin: 0, fontWeight: '500' }}>
                    Click or drop a thumbnail here
                  </p>
                  <p
                    style={{
                      margin: '4px 0 0',
                      fontSize: '12px',
                      color: '#6c757d',
                    }}
                  >
                    Supports JPG, PNG, GIF up to 10MB
                  </p>
                </div>
              )}
            </div>
          </div>
          <CustomButton
            lable={isSubmitting ? 'Creating...' : 'Create Course'}
            className="ss-btn-full"
            type="submit"
            disabled={isSubmitting}
          />
        </form>
      </Modal.Body>
    </Modal>
  );
}

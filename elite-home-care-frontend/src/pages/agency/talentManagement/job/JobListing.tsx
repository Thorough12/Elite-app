/* eslint-disable @typescript-eslint/no-explicit-any */
import AddressAutocomplete from '../../../../components/AddressAutocomplete';
import CustomButton from '../../../../components/common/CustomButton';
import Pagination from '../../../../components/common/Tables/Pagination';
import DeleteModal from '../../../../components/DeleteModal';
import Footer from '../../../../components/layouts/Footer';
import Header from '../../../../components/layouts/Header';
import Sidebar from '../../../../components/layouts/Sidebar';

import { useEffect, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import { toast } from 'react-hot-toast';
import InputField from '../../../../components/common/InputField';
import JobCard from '../../../../components/common/JobCard';
import JobCardSkeleton from '../../../../components/common/JobCardSkeleton';
import { JobItem, useJobs } from '../../../../hooks/useJobs';
import '../../../../styles/google-places-fix.css';

interface Address {
  street?: string;
  country?: string;
  state?: string;
  city?: string;
  postalCode?: string;
  lat?: number;
  lon?: number;
}

const JobListing: React.FC = () => {
  const [modalShow, setModalShow] = useState(false);
  const [editModalShow, setEditModalShow] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8); // Show 8 jobs per page to match the grid
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingJob, setEditingJob] = useState<JobItem | null>(null);

  const { jobs, pagination, isLoading, isError, addJob, deleteJob, editJob } =
    useJobs({
      page: currentPage,
      page_size: pageSize,
    });

  const [formData, setFormData] = useState({
    title: '',
    employment_type: '',
    status: 'Open',
    job_description: '',
    street_address: '',
    city: '',
    state: '',
    zipcode: '',
    country: 'USA',
    lat: '',
    lon: '',
    salary_min: 0,
    salary_max: 0,
    salary_unit: 'hour',
    benefits: '',
    application_deadline: '',
    contact_email: '',
    contact_phone: '',
    experience: '',
    job_location: '',
    prefered_gender: 'both',
    qualification: '',
  });

  const [editFormData, setEditFormData] = useState({
    title: '',
    employment_type: '',
    status: 'Open',
    job_description: '',
    street_address: '',
    city: '',
    state: '',
    zipcode: '',
    country: 'USA',
    lat: '',
    lon: '',
    salary_min: 0,
    salary_max: 0,
    salary_unit: 'hour',
    benefits: '',
    application_deadline: '',
    contact_email: '',
    contact_phone: '',
    experience: 0,
    job_location: '',
    prefered_gender: 'both',
    qualification: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]:
        field === 'salary_min' || field === 'salary_max'
          ? parseInt(value) || 0
          : value,
    }));
  };

  const handleAddressChange = (address: Address) => {
    setFormData(prev => ({
      ...prev,
      street_address: address.street || '',
      city: address.city || '',
      state: address.state || '',
      zipcode: address.postalCode || '',
      country: address.country || 'USA',
      lat: address.lat?.toString() || '',
      lon: address.lon?.toString() || '',
      job_location: address.city || '',
    }));
  };

  const handleSubmitJob = async () => {
    // Validate salary
    if (formData.salary_min > formData.salary_max) {
      toast.error('Minimum Salary cannot be greater than Maximum Salary');
      return;
    }

    const result = await addJob(formData);
    if (result) {
      setModalShow(false);
      setFormData({
        title: '',
        employment_type: '',
        status: 'Open',
        job_description: '',
        street_address: '',
        city: '',
        state: '',
        zipcode: '',
        country: 'USA',
        lat: '',
        lon: '',
        salary_min: 0,
        salary_max: 0,
        salary_unit: 'hour',
        benefits: '',
        application_deadline: '',
        contact_email: '',
        contact_phone: '',
        experience: '',
        job_location: '',
        prefered_gender: 'both',
        qualification: '',
      });
    }
  };

  // Fix Google Places dropdown z-index in modal
  useEffect(() => {
    if (modalShow || editModalShow) {
      const timer = setTimeout(() => {
        const pacContainers = document.querySelectorAll('.pac-container');
        pacContainers.forEach(container => {
          (container as HTMLElement).style.zIndex = '9999';
          (container as HTMLElement).style.position = 'fixed';
        });
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [modalShow, editModalShow]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when page size changes
  };

  const handleDeleteClick = (jobId: string) => {
    setSelectedJobId(jobId);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedJobId) return;

    setIsDeleting(true);
    try {
      const success = await deleteJob(selectedJobId);
      if (success) {
        setShowDeleteModal(false);
        setSelectedJobId(null);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditClick = (jobId: string) => {
    const jobToEdit = jobs.find((job: JobItem) => job.id === jobId);
    if (jobToEdit) {
      setEditingJob(jobToEdit);
      setEditFormData({
        title: jobToEdit.title,
        employment_type: jobToEdit.employment_type,
        status: jobToEdit.status,
        job_description: jobToEdit.job_description,
        street_address: jobToEdit.street_address,
        city: jobToEdit.city,
        state: jobToEdit.state,
        zipcode: jobToEdit.zipcode,
        country: jobToEdit.country,
        lat: jobToEdit.location?.lat?.toString() || '',
        lon: jobToEdit.location?.lon?.toString() || '',
        salary_min: jobToEdit.salary_min,
        salary_max: jobToEdit.salary_max,
        salary_unit: jobToEdit.salary_unit,
        benefits: jobToEdit.benefits,
        application_deadline: jobToEdit.application_deadline,
        contact_email: jobToEdit.contact_email,
        contact_phone: jobToEdit.contact_phone,
        experience: parseInt(jobToEdit.experience) || 0,
        job_location: jobToEdit.city || '',
        prefered_gender: 'both', // Default since it's not in JobItem interface
        qualification: '', // Default since it's not in JobItem interface
      });
      setEditModalShow(true);
    }
  };

  const handleEditInputChange = (field: string, value: string) => {
    setEditFormData(prev => ({
      ...prev,
      [field]:
        field === 'salary_min' || field === 'salary_max'
          ? parseInt(value) || 0
          : value,
    }));
  };

  const handleEditAddressChange = (address: Address) => {
    setEditFormData(prev => ({
      ...prev,
      street_address: address.street || '',
      city: address.city || '',
      state: address.state || '',
      zipcode: address.postalCode || '',
      country: address.country || 'USA',
      lat: address.lat?.toString() || '',
      lon: address.lon?.toString() || '',
      job_location: address.city || '',
    }));
  };

  const handleEditSubmit = async () => {
    if (!editingJob) return;

    // Validate salary
    if (editFormData.salary_min > editFormData.salary_max) {
      toast.error('Minimum Salary cannot be greater than Maximum Salary');
      return;
    }

    const result = await editJob(editingJob.id, editFormData);
    if (result) {
      setEditModalShow(false);
      setEditingJob(null);
      setEditFormData({
        title: '',
        employment_type: '',
        status: 'Open',
        job_description: '',
        street_address: '',
        city: '',
        state: '',
        zipcode: '',
        country: 'USA',
        lat: '',
        lon: '',
        salary_min: 0,
        salary_max: 0,
        salary_unit: 'hour',
        benefits: '',
        application_deadline: '',
        contact_email: '',
        contact_phone: '',
        experience: 0,
        job_location: '',
        prefered_gender: 'both',
        qualification: '',
      });
    }
  };

  const renderJobs = () => {
    if (isLoading) {
      return Array.from({ length: pageSize }).map((_, index) => (
        <div key={index} className="grid-item">
          <JobCardSkeleton />
        </div>
      ));
    }

    if (isError) {
      return (
        <div className="grid-item col-span-4">
          <div className="text-center py-4 text-danger">
            Error loading job listings
          </div>
        </div>
      );
    }

    if (!jobs || jobs.length === 0) {
      return (
        <div className="grid-item col-span-4">
          <div className="text-center py-4 text-muted">
            No job listings found
          </div>
        </div>
      );
    }

    return jobs.map((job: JobItem) => (
      <div key={job.id} className="grid-item">
        <JobCard
          job={job}
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
          type="editor"
        />
      </div>
    ));
  };

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-title has-button">
              <div>
                <h2 className="h3">Job Posting</h2>
                {!isLoading && pagination && (
                  <p className="text-muted mb-0">
                    Showing {jobs.length} of {pagination.total_items} jobs
                  </p>
                )}
              </div>
              <CustomButton
                lable="Post Job"
                onClick={() => setModalShow(true)}
              />
            </div>
            <div className="grid-4 mb-40 job-card-row">{renderJobs()}</div>

            {/* Pagination Component */}
            {pagination && pagination.total_pages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <div className="job-paginationwrap">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={pagination.total_pages}
                    pageSize={pageSize}
                    totalItems={pagination.total_items}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                    showSizeOptions={false}
                  />
                </div>
              </div>
            )}
            <Modal
              show={modalShow}
              onHide={() => setModalShow(false)}
              aria-labelledby="contained-modal-title-vcenter"
              centered
            >
              <Modal.Header closeButton>
                <h3>Post New job</h3>
              </Modal.Header>
              <Modal.Body>
                <div className="modal-form-wrap">
                  <div className="row">
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter job title"
                        id="jobtitle"
                        name="jobtitle"
                        label="Job Title"
                        value={formData.title}
                        onChange={e =>
                          handleInputChange('title', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <div className="form-group">
                        <label htmlFor="emptype">Employment Type</label>
                        <select
                          id="emptype"
                          name="emptype"
                          className="form-control"
                          value={formData.employment_type}
                          onChange={e =>
                            handleInputChange('employment_type', e.target.value)
                          }
                        >
                          <option value="">Select employment type</option>
                          <option value="Full-time">Full-time</option>
                          <option value="Part-time">Part-time</option>
                          <option value="Contract">Contract</option>
                          <option value="Temporary">Temporary</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <div className="form-group">
                        <label htmlFor="status">Status</label>
                        <select
                          id="status"
                          name="status"
                          className="form-control"
                          value={formData.status}
                          onChange={e =>
                            handleInputChange('status', e.target.value)
                          }
                        >
                          <option value="Open">Open</option>
                          <option value="Closed">Closed</option>
                          <option value="Draft">Draft</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter qualification"
                        id="qualification"
                        name="qualification"
                        label="Qualification"
                        value={formData.qualification}
                        onChange={e =>
                          handleInputChange('qualification', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-12">
                      <div className="form-group">
                        <label htmlFor="desc">Job Description</label>
                        <textarea
                          name="desc"
                          id="desc"
                          placeholder="Enter description"
                          className="form-control"
                          value={formData.job_description}
                          onChange={e =>
                            handleInputChange('job_description', e.target.value)
                          }
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div
                        className="google-places-wrapper modal-autocomplete"
                        style={{ position: 'relative', zIndex: 100 }}
                      >
                        <AddressAutocomplete
                          address={{
                            street: formData.street_address,
                            city: formData.city,
                            state: formData.state,
                            country: formData.country,
                            postalCode: formData.zipcode,
                            lat: parseFloat(formData.lat) || undefined,
                            lon: parseFloat(formData.lon) || undefined,
                          }}
                          onAddressChange={handleAddressChange}
                          className="job-modal-address"
                        />
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter zipcode"
                        id="zipcode"
                        name="zipcode"
                        label="Zipcode (if not auto-filled)"
                        value={formData.zipcode}
                        onChange={e =>
                          handleInputChange('zipcode', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <div className="form-group">
                        <label>Auto-filled Address Info</label>
                        <div className="p-2 bg-light border rounded">
                          <small className="text-muted">
                            <strong>City:</strong> {formData.city || 'Not set'}
                            <br />
                            <strong>State:</strong>{' '}
                            {formData.state || 'Not set'}
                            <br />
                            <strong>Country:</strong>{' '}
                            {formData.country || 'Not set'}
                            <br />
                            <strong>Coordinates:</strong>{' '}
                            {formData.lat && formData.lon
                              ? `${formData.lat}, ${formData.lon}`
                              : 'Not available'}
                          </small>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter job location"
                        id="joblocation"
                        name="joblocation"
                        label="Job Location"
                        value={formData.job_location}
                        onChange={e =>
                          handleInputChange('job_location', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter country"
                        id="country"
                        name="country"
                        label="Country"
                        value={formData.country}
                        onChange={e =>
                          handleInputChange('country', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-4">
                      <InputField
                        type="number"
                        placeholder="Min salary"
                        id="salarymin"
                        name="salarymin"
                        label="Minimum Salary"
                        value={formData.salary_min.toString()}
                        onChange={e =>
                          handleInputChange('salary_min', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-4">
                      <InputField
                        type="number"
                        placeholder="Max salary"
                        id="salarymax"
                        name="salarymax"
                        label="Maximum Salary"
                        value={formData.salary_max.toString()}
                        onChange={e =>
                          handleInputChange('salary_max', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-4">
                      <div className="form-group">
                        <label htmlFor="salaryunit">Salary Unit</label>
                        <select
                          id="salaryunit"
                          name="salaryunit"
                          className="form-control"
                          value={formData.salary_unit}
                          onChange={e =>
                            handleInputChange('salary_unit', e.target.value)
                          }
                        >
                          <option value="hour">Per Hour</option>
                          <option value="day">Per Day</option>
                          <option value="week">Per Week</option>
                          <option value="month">Per Month</option>
                          <option value="year">Per Year</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter benefits"
                        id="benefits"
                        name="benefits"
                        label="Benefits"
                        value={formData.benefits}
                        onChange={e =>
                          handleInputChange('benefits', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter experience required"
                        id="experience"
                        name="experience"
                        label="Experience Required (years)"
                        value={formData.experience}
                        onChange={e =>
                          handleInputChange('experience', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="date"
                        placeholder=""
                        id="deadline"
                        name="deadline"
                        label="Application Deadline"
                        value={formData.application_deadline}
                        onChange={e =>
                          handleInputChange(
                            'application_deadline',
                            e.target.value
                          )
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <div className="form-group">
                        <label htmlFor="gender">Preferred Gender</label>
                        <select
                          id="gender"
                          name="gender"
                          className="form-control"
                          value={formData.prefered_gender}
                          onChange={e =>
                            handleInputChange('prefered_gender', e.target.value)
                          }
                        >
                          <option value="both">Both</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="email"
                        placeholder="Enter contact email"
                        id="contactemail"
                        name="contactemail"
                        label="Contact Email"
                        value={formData.contact_email}
                        onChange={e =>
                          handleInputChange('contact_email', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="tel"
                        placeholder="Enter contact phone"
                        id="contactphone"
                        name="contactphone"
                        label="Contact Phone"
                        value={formData.contact_phone}
                        onChange={e =>
                          handleInputChange('contact_phone', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                  </div>

                  <CustomButton
                    lable="Post"
                    className="ss-btn-full"
                    onClick={handleSubmitJob}
                  />
                </div>
              </Modal.Body>
            </Modal>

            {/* Edit Job Modal */}
            <Modal
              show={editModalShow}
              onHide={() => setEditModalShow(false)}
              aria-labelledby="contained-modal-title-vcenter"
              centered
            >
              <Modal.Header closeButton>
                <h3>Edit Job</h3>
              </Modal.Header>
              <Modal.Body>
                <div className="modal-form-wrap">
                  <div className="row">
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter job title"
                        id="editjobtitle"
                        name="editjobtitle"
                        label="Job Title"
                        value={editFormData.title}
                        onChange={e =>
                          handleEditInputChange('title', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <div className="form-group">
                        <label htmlFor="editemptype">Employment Type</label>
                        <select
                          id="editemptype"
                          name="editemptype"
                          className="form-control"
                          value={editFormData.employment_type}
                          onChange={e =>
                            handleEditInputChange(
                              'employment_type',
                              e.target.value
                            )
                          }
                        >
                          <option value="">Select employment type</option>
                          <option value="Full-time">Full-time</option>
                          <option value="Part-time">Part-time</option>
                          <option value="Contract">Contract</option>
                          <option value="Temporary">Temporary</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <div className="form-group">
                        <label htmlFor="editstatus">Status</label>
                        <select
                          id="editstatus"
                          name="editstatus"
                          className="form-control"
                          value={editFormData.status}
                          onChange={e =>
                            handleEditInputChange('status', e.target.value)
                          }
                        >
                          <option value="Open">Open</option>
                          <option value="Closed">Closed</option>
                          <option value="Draft">Draft</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter qualification"
                        id="editqualification"
                        name="editqualification"
                        label="Qualification"
                        value={editFormData.qualification}
                        onChange={e =>
                          handleEditInputChange('qualification', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-12">
                      <div className="form-group">
                        <label htmlFor="editdesc">Job Description</label>
                        <textarea
                          name="editdesc"
                          id="editdesc"
                          placeholder="Enter description"
                          className="form-control"
                          value={editFormData.job_description}
                          onChange={e =>
                            handleEditInputChange(
                              'job_description',
                              e.target.value
                            )
                          }
                        />
                      </div>
                    </div>
                    <div className="col-lg-12">
                      <div
                        className="google-places-wrapper modal-autocomplete"
                        style={{ position: 'relative', zIndex: 100 }}
                      >
                        <AddressAutocomplete
                          address={{
                            street: editFormData.street_address,
                            city: editFormData.city,
                            state: editFormData.state,
                            country: editFormData.country,
                            postalCode: editFormData.zipcode,
                            lat: parseFloat(editFormData.lat) || undefined,
                            lon: parseFloat(editFormData.lon) || undefined,
                          }}
                          onAddressChange={handleEditAddressChange}
                          className="job-modal-address"
                        />
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter zipcode"
                        id="editzipcode"
                        name="editzipcode"
                        label="Zipcode (if not auto-filled)"
                        value={editFormData.zipcode}
                        onChange={e =>
                          handleEditInputChange('zipcode', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <div className="form-group">
                        <label>Auto-filled Address Info</label>
                        <div className="p-2 bg-light border rounded">
                          <small className="text-muted">
                            <strong>City:</strong>{' '}
                            {editFormData.city || 'Not set'}
                            <br />
                            <strong>State:</strong>{' '}
                            {editFormData.state || 'Not set'}
                            <br />
                            <strong>Country:</strong>{' '}
                            {editFormData.country || 'Not set'}
                            <br />
                            <strong>Coordinates:</strong>{' '}
                            {editFormData.lat && editFormData.lon
                              ? `${editFormData.lat}, ${editFormData.lon}`
                              : 'Not available'}
                          </small>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter job location"
                        id="editjoblocation"
                        name="editjoblocation"
                        label="Job Location"
                        value={editFormData.job_location}
                        onChange={e =>
                          handleEditInputChange('job_location', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter country"
                        id="editcountry"
                        name="editcountry"
                        label="Country"
                        value={editFormData.country}
                        onChange={e =>
                          handleEditInputChange('country', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-4">
                      <InputField
                        type="number"
                        placeholder="Min salary"
                        id="editsalarymin"
                        name="editsalarymin"
                        label="Minimum Salary"
                        value={editFormData.salary_min.toString()}
                        onChange={e =>
                          handleEditInputChange('salary_min', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-4">
                      <InputField
                        type="number"
                        placeholder="Max salary"
                        id="editsalarymax"
                        name="editsalarymax"
                        label="Maximum Salary"
                        value={editFormData.salary_max.toString()}
                        onChange={e =>
                          handleEditInputChange('salary_max', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-4">
                      <div className="form-group">
                        <label htmlFor="editsalaryunit">Salary Unit</label>
                        <select
                          id="editsalaryunit"
                          name="editsalaryunit"
                          className="form-control"
                          value={editFormData.salary_unit}
                          onChange={e =>
                            handleEditInputChange('salary_unit', e.target.value)
                          }
                        >
                          <option value="hour">Per Hour</option>
                          <option value="day">Per Day</option>
                          <option value="week">Per Week</option>
                          <option value="month">Per Month</option>
                          <option value="year">Per Year</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter benefits"
                        id="editbenefits"
                        name="editbenefits"
                        label="Benefits"
                        value={editFormData.benefits}
                        onChange={e =>
                          handleEditInputChange('benefits', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="text"
                        placeholder="Enter experience required"
                        id="editexperience"
                        name="editexperience"
                        label="Experience Required (years)"
                        value={editFormData.experience as any}
                        onChange={e =>
                          handleEditInputChange('experience', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="date"
                        placeholder=""
                        id="editdeadline"
                        name="editdeadline"
                        label="Application Deadline"
                        value={editFormData.application_deadline}
                        onChange={e =>
                          handleEditInputChange(
                            'application_deadline',
                            e.target.value
                          )
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <div className="form-group">
                        <label htmlFor="editgender">Preferred Gender</label>
                        <select
                          id="editgender"
                          name="editgender"
                          className="form-control"
                          value={editFormData.prefered_gender}
                          onChange={e =>
                            handleEditInputChange(
                              'prefered_gender',
                              e.target.value
                            )
                          }
                        >
                          <option value="both">Both</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="email"
                        placeholder="Enter contact email"
                        id="editcontactemail"
                        name="editcontactemail"
                        label="Contact Email"
                        value={editFormData.contact_email}
                        onChange={e =>
                          handleEditInputChange('contact_email', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-lg-6">
                      <InputField
                        type="tel"
                        placeholder="Enter contact phone"
                        id="editcontactphone"
                        name="editcontactphone"
                        label="Contact Phone"
                        value={editFormData.contact_phone}
                        onChange={e =>
                          handleEditInputChange('contact_phone', e.target.value)
                        }
                        className="form-control no-icon"
                      />
                    </div>
                  </div>

                  <CustomButton
                    lable="Update Job"
                    className="ss-btn-full"
                    onClick={handleEditSubmit}
                  />
                </div>
              </Modal.Body>
            </Modal>

            <DeleteModal
              showConfirm={showDeleteModal}
              setShowConfirm={setShowDeleteModal}
              isDeleting={isDeleting}
              handleDelete={handleDeleteConfirm}
            />
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default JobListing;

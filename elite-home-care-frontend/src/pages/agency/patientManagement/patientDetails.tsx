/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import CustomButton from '../../../components/common/CustomButton';
import InputField from '../../../components/common/InputField';
import Footer from '../../../components/layouts/Footer';
import Header from '../../../components/layouts/Header';
import Sidebar from '../../../components/layouts/Sidebar';
// import InputDropdown from "../../../components/common/InputDropdown";

import { Nav, Tab } from 'react-bootstrap';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Modal from 'react-bootstrap/Modal';

import { ImagePath } from '../../../theme/ImagePath';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useLocation, useParams } from 'react-router-dom';
import useSWR from 'swr';
import { BASE_URL, ENDPOINTS, getApiUrl } from '../../../config/api';
import { get, patch, post } from '../../../utils/apiUtils';

import { FaCircleUser } from 'react-icons/fa6';
import { LuPencil } from 'react-icons/lu';

// Components
import PatientEligibilityTab from './PatientEligibilityTab';

// import DatePicker from "react-datepicker";
import 'react-datepicker/dist/react-datepicker.css';

// Custom CSS for medical modal
const medicalModalStyles = `
  .medical-modal .modal-content {
    border-radius: 1rem;
  }
  .medical-modal .modal-header {
    border-bottom: none;
    padding-bottom: 0;
  }
  .medical-modal .modal-body {
    padding: 1rem 2rem 2rem;
  }
  .medical-modal .rounded-pill {
    border-radius: 50px !important;
    height: 46px;
    padding-left: 20px;
    padding-right: 20px;
  }
  .medical-modal .form-check {
    margin-top: 10px;
  }
  .medical-modal .form-check-input {
    width: 20px;
    height: 20px;
  }
  .medical-modal .form-check-label {
    padding-left: 8px;
    line-height: 20px;
    font-weight: 500;
  }
  .medical-modal p {
    margin-bottom: 5px;
    font-size: 16px;
    font-weight: 500;
  }
  .medical-modal .btn-primary {
    background-color: #9667e0;
    border-color: #9667e0;
    min-width: 120px;
  }
  .medical-modal .btn-secondary {
    background-color: #82868b;
    border-color: #82868b;
    min-width: 120px;
  }

  .data-label.active {
    background-color: #f8f9fa;
    border-left: 3px solid #9667e0;
  }

  .edit-icon {
    color: #6c757d;
    cursor: pointer;
  }

  .edit-icon:hover {
    color: #7367f0;
  }

  .days-schedule {
    display: flex;
    gap: 5px;
    margin-top: 5px;
  }

  .days-schedule span {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background-color: #f5f5f5;
    color: #82868b;
    font-size: 12px;
    font-weight: 500;
  }

  .days-schedule span.active {
    background-color: #7367f0;
    color: white;
  }

  .action-buttons {
    display: flex;
    align-items: center;
  }
`;

import BackButton from '../../../components/common/BackButton';
import PatientEvvTab from './PatientEvvTab';

// SWR fetcher function
const fetcher = async (url: string) => {
  const { data, isSuccess, error } = await get(url);
  if (!isSuccess) {
    throw new Error(error || 'Failed to fetch patient data');
  }
  return data;
};

// Function to format date from ISO to readable format
const formatDate = (dateString: string | unknown): string => {
  if (!dateString || typeof dateString !== 'string') return 'N/A';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return 'N/A';
  }
};

// Function to get first letter of string capitalized
const capitalizeFirstLetter = (string: string) => {
  if (!string) return '';
  return string.charAt(0).toUpperCase() + string.slice(1);
};

// Define interfaces for patient data
interface MedicalInfoItem {
  [key: string]: string | number | boolean;
}

interface CarePlanItem {
  title?: string;
  description?: string;
  date?: string;
  status?: string;
  [key: string]: string | number | boolean | undefined;
}

interface ChecklistItem {
  id?: string;
  user?: string;
  checkpoint?: string | null;
  title?: string;
  description?: string;
  name?: string;
  completed?: boolean;
  checked?: boolean | string | number;
  date?: string;
  [key: string]: string | number | boolean | null | undefined;
}

interface PatientDetails {
  id?: string;
  full_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  age?: number;
  patient_status?: string;
  status?: string;
  residence_status?: string;
  address?:
  | {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    [key: string]: string | undefined;
  }
  | string;
  medical_info?: MedicalInfoItem[];
  careplan?: CarePlanItem[];
  checklist?: ChecklistItem[];
  profile?: Record<string, unknown>;
  user?: Record<string, unknown>;
  [key: string]: unknown;
}

const PatientDetails: React.FC = () => {
  const [modalShow, setModalShow] = useState(false);
  const [modalShow2, setModalShow2] = useState(false);
  const [editCarePlanModalShow, setEditCarePlanModalShow] = useState(false);
  const [newChecklistItem, setNewChecklistItem] = useState('');
  const [isSubmittingChecklist, setIsSubmittingChecklist] = useState(false);
  const [selectedCarePlan, setSelectedCarePlan] = useState<CarePlanItem | null>(
    null
  );
  const [medicalModalShow, setMedicalModalShow] = useState(false);
  const [isEditingMedical, setIsEditingMedical] = useState(false);
  const [selectedMedicalIndex, setSelectedMedicalIndex] = useState(0);
  const [carePlanFormData, setCarePlanFormData] = useState({
    service_id: '',
    care_plan_note: '',
    care_plan_status: '',
    care_plan_type: 'Daily',
    care_plan_frequency: 'Once per day',
    care_plan_duration: '2',
    is_monday: false,
    is_tuesday: false,
    is_wednesday: false,
    is_thursday: false,
    is_friday: false,
    is_saturday: false,
    is_sunday: false,
  });
  const [isSubmittingCarePlan, setIsSubmittingCarePlan] = useState(false);
  const [services, setServices] = useState<{ id: string; name: string }[]>([]);

  // Add the medical modal styles to the document
  useEffect(() => {
    // Create a style element
    const styleElement = document.createElement('style');
    styleElement.innerHTML = medicalModalStyles;
    document.head.appendChild(styleElement);

    // Clean up on component unmount
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  // Fetch services from API
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const url = getApiUrl('/agency/service-list');
        const { data, error } = await get(url);

        if (data && data?.data.length > 0) {
          // Transform the data into the format we need
          const servicesList = data?.data?.map((service: any) => ({
            id: service.id,
            name: service.name,
          }));
          setServices(servicesList);
        } else {
          console.error('Failed to fetch services:', error);
        }
      } catch (err) {
        console.error('Error fetching services:', err);
      }
    };

    fetchServices();
  }, []);

  const [medicalFormData, setMedicalFormData] = useState({
    medical_diagnosis_code: '',
    medicaid_number: '',
    medicare_number: '',
    insurance: '',
    insurance_number: '',
    case_manager_name: '',
    case_manager_number: '',
    authorization_number: '',
    allergies: false,
  });

  // Care plan frequency options
  const frequencyOptions = [
    'Once per day',
    'Twice per day',
    'Three times per day',
    'As needed',
  ];

  // Care plan type options
  const typeOptions = ['Daily', 'Weekly', 'Monthly', 'As needed'];

  // Get patient ID from URL params or query params
  const { id: idFromParams } = useParams<{ id: string }>();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const idFromQuery = searchParams.get('id');

  // Use ID from params or query params, with params taking precedence
  const id = idFromParams || idFromQuery || '';

  // Fetch patient details using SWR
  const {
    data: patientResponse,
    error,
    isLoading,
    mutate, // Add mutate function to refresh data
  } = useSWR(
    id ? getApiUrl(`${ENDPOINTS.AGENCY.CLIENTS.DETAILS}/${id}`) : null,
    fetcher
  );

  // Create combined data object from response
  const patientDetails = patientResponse?.data;
  const combined: PatientDetails | null = patientDetails
    ? {
      ...(patientDetails.profile || {}),
      ...(patientDetails.user || {}),
      ...patientDetails,
    }
    : null;

  // Handle error state
  useEffect(() => {
    if (error) {
      toast.error('Failed to load patient details');
      console.error('Error loading patient details:', error);
    }
  }, [error]);

  // Function to handle care plan submission
  const handleAddCarePlan = async () => {
    if (
      !carePlanFormData.service_id ||
      !carePlanFormData.care_plan_note ||
      !carePlanFormData.care_plan_type ||
      !carePlanFormData.care_plan_frequency ||
      !carePlanFormData.care_plan_duration ||
      !(
        carePlanFormData.is_monday ||
        carePlanFormData.is_tuesday ||
        carePlanFormData.is_wednesday ||
        carePlanFormData.is_thursday ||
        carePlanFormData.is_friday ||
        carePlanFormData.is_saturday ||
        carePlanFormData.is_sunday
      )
    ) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmittingCarePlan(true);

    try {
      // Use a custom URL for the care plan endpoint
      const url = getApiUrl('/agency/add-care-plan');
      const { isSuccess, error: apiError } = await post(
        `${url}/${id}`,
        carePlanFormData
      );

      if (isSuccess) {
        setModalShow2(false);
        // Reset form data
        setCarePlanFormData({
          service_id: '',
          care_plan_note: '',
          care_plan_status: '',
          care_plan_type: 'Daily',
          care_plan_frequency: 'Once per day',
          care_plan_duration: '2',
          is_monday: false,
          is_tuesday: false,
          is_wednesday: false,
          is_thursday: false,
          is_friday: false,
          is_saturday: false,
          is_sunday: false,
        });
        // Refresh the patient data
        mutate();
      } else {
        toast.error(apiError || 'Failed to add care plan');
      }
    } catch (err) {
      console.error('Error adding care plan:', err);
      toast.error('An error occurred while adding the care plan');
    } finally {
      setIsSubmittingCarePlan(false);
    }
  };

  // Function to handle editing a care plan
  const handleEditCarePlan = async () => {
    if (!carePlanFormData.service_id || !carePlanFormData.care_plan_note) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmittingCarePlan(true);

    try {
      // Use the edit-care-plan endpoint with the care plan ID
      const url = getApiUrl('/agency/edit-care-plan');
      const carePlanId = selectedCarePlan?.id;

      if (!carePlanId) {
        toast.error('Care plan ID is missing');
        return;
      }

      const { isSuccess, error: apiError } = await patch(
        `${url}/${carePlanId}`,
        carePlanFormData
      );

      if (isSuccess) {
        setEditCarePlanModalShow(false);
        // Reset selected care plan
        setSelectedCarePlan(null);
        // Reset form data
        setCarePlanFormData({
          service_id: '',
          care_plan_note: '',
          care_plan_status: '',
          care_plan_type: 'Daily',
          care_plan_frequency: 'Once per day',
          care_plan_duration: '2',
          is_monday: false,
          is_tuesday: false,
          is_wednesday: false,
          is_thursday: false,
          is_friday: false,
          is_saturday: false,
          is_sunday: false,
        });
        // Refresh the patient data
        mutate();
      } else {
        toast.error(apiError || 'Failed to update care plan');
      }
    } catch (err) {
      console.error('Error updating care plan:', err);
      toast.error('An error occurred while updating the care plan');
    } finally {
      setIsSubmittingCarePlan(false);
    }
  };

  const userid = id;

  // Handle loading state
  if (isLoading) {
    return (
      <div className="wrapper">
        <Sidebar />
        <div className="main">
          <Header />
          <main className="content">
            <div className="container-fluid text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2">Loading patient details...</p>
            </div>
          </main>
          <Footer />
        </div>
      </div>
    );
  }

  // Function to handle adding a new checklist item
  const handleAddChecklistItem = async () => {
    if (!newChecklistItem.trim()) {
      toast.error('Please enter a checklist item');
      return;
    }

    setIsSubmittingChecklist(true);

    try {
      // Use the add-check-list endpoint with the patient ID
      const url = getApiUrl('/agency/add-check-list');

      const { isSuccess } = await post(`${url}/${id}`, {
        checklist: newChecklistItem,
      });

      if (isSuccess) {
        // Reset form data
        setNewChecklistItem('');
        // Show success message
        // Refresh the patient data
        mutate();
      }
    } catch (err) {
      console.error('Error adding checklist item:', err);
    } finally {
      setIsSubmittingChecklist(false);
    }
  };

  const handleClick = (plan: any) => {
    setEditCarePlanModalShow(true);
    setSelectedCarePlan(plan);
    setCarePlanFormData({
      service_id: String(
        plan.service_id || ''
      ),
      care_plan_note: String(
        plan.care_plan_note || ''
      ),
      care_plan_status: String(
        plan.care_plan_status || ''
      ),
      care_plan_type: String(
        plan.care_plan_type || 'Daily'
      ),
      care_plan_frequency: String(
        plan.care_plan_frequency ||
        'Once per day'
      ),
      care_plan_duration: String(
        plan.care_plan_duration || '2'
      ),
      is_monday: plan.is_monday === "Yes",
      is_tuesday: plan.is_tuesday === "Yes",
      is_wednesday: plan.is_wednesday === "Yes",
      is_thursday: plan.is_thursday === "Yes",
      is_friday: plan.is_friday === "Yes",
      is_saturday: plan.is_saturday === "Yes",
      is_sunday: plan.is_sunday === "Yes",
    });
    // Open the edit modal
    setEditCarePlanModalShow(true);
  }

  const addTask = () => {
    setModalShow2(true)
    setCarePlanFormData({
      service_id: '',
      care_plan_note: '',
      care_plan_status: '',
      care_plan_type: 'Daily',
      care_plan_frequency: 'Once per day',
      care_plan_duration: '2',
      is_monday: false,
      is_tuesday: false,
      is_wednesday: false,
      is_thursday: false,
      is_friday: false,
      is_saturday: false,
      is_sunday: false,
    })
  }

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <BackButton />

            <div className="common-tab-wrap">
              <div className="common-tab-header">
                <div className="common-tab-user">
                  <FaCircleUser className="common-tab-user-icon" />
                  <div className="common-tab-user-dtls">
                    <h3>
                      {combined?.full_name}
                      <span className="usr-status">
                        {capitalizeFirstLetter(
                          combined?.patient_status || combined?.status || ''
                        )}
                      </span>
                    </h3>
                  </div>
                </div>

                <ul className="common-tab-contact">
                  <li>
                    <a
                      href={`tel:${combined?.phone_number || combined?.phone || ''
                        }`}
                    >
                      {safeString(combined?.phone_number || combined?.phone)}
                    </a>
                  </li>
                  <li>
                    <a href={`mailto:${combined?.email || ''}`}>
                      {combined?.email || ''}
                    </a>
                  </li>
                </ul>
              </div>

              <div className="common-tab-body">
                <Tab.Container defaultActiveKey="demographic">
                  <Nav variant="tabs" className="pr-custom-tab-nav">
                    <Nav.Item>
                      <Nav.Link eventKey="demographic">Demographic</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="medical">Medical</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="records">Records</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="assessments">Assessments</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="eligibility">Eligibility</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="careplan">Care Plan</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="evv">EVV</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="checklist">Checklist</Nav.Link>
                    </Nav.Item>
                  </Nav>

                  <Tab.Content className="pr-custom-tab-body p-0">
                    <Tab.Pane eventKey="demographic">
                      <div className="dashboard-title has-button">
                        <h2 className="h3">Demographic Information</h2>
                      </div>

                      <ul className="pr-info-wrap info-nofit-col">
                        <li>
                          <div className="pr-info-card">
                            <p>referral source</p>
                            <h6>{safeString(combined?.referral_source)}</h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>Gender</p>
                            <h6>
                              {capitalizeFirstLetter(combined?.gender || '')}
                            </h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>date of Birth</p>
                            <h6>{formatDate(combined?.date_of_birth || '')}</h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>Age</p>
                            <h6>{safeString(combined?.patient_age)}</h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>Patient Status</p>
                            <h6>
                              {capitalizeFirstLetter(
                                combined?.patient_status || ''
                              )}
                            </h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>Residence Status</p>
                            <h6>
                              {capitalizeFirstLetter(
                                combined?.residence_status || ''
                              )}
                            </h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>payer source</p>
                            <h6>{safeString(combined?.payer_source)}</h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>weekly hours</p>
                            <h6>
                              {safeString(combined?.weekly_hour)}{' '}
                              {combined?.weekly_hour ? 'Hours' : ''}
                            </h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>ideal schedule</p>
                            <h6>{safeString(combined?.ideal_schedule)}</h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>prior agency experience</p>
                            <h6>
                              {typeof combined?.first_time_agency === 'string'
                                ? combined.first_time_agency.toLowerCase() ===
                                  'yes'
                                  ? 'N/A'
                                  : safeString(combined?.prior_agency_expe)
                                : combined?.first_time_agency === true
                                  ? 'N/A'
                                  : safeString(combined?.prior_agency_expe)}
                            </h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>number of people living at member's residence</p>
                            <h6>{safeString(combined?.no_family_member)}</h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>1st time using an agency?</p>
                            <h6>
                              {typeof combined?.first_time_agency === 'string'
                                ? combined.first_time_agency.toLowerCase() ===
                                    'yes'
                                  ? 'Yes'
                                  : combined.first_time_agency.toLowerCase() ===
                                      'no'
                                    ? 'No'
                                    : safeString(combined.first_time_agency)
                                : combined?.first_time_agency
                                  ? 'Yes'
                                  : 'No'}
                            </h6>
                          </div>
                        </li>
                        {/* <li>
                          <div className="pr-info-card">
                            <p>smoking </p>
                            <h6>
                              {typeof combined?.is_smoking === 'string'
                                ? combined.is_smoking.toLowerCase() === 'yes'
                                  ? 'Yes'
                                  : combined.is_smoking.toLowerCase() === 'no'
                                    ? 'No'
                                    : safeString(combined.is_smoking)
                                : combined?.is_smoking
                                  ? 'Yes'
                                  : 'No'}
                            </h6>
                          </div>
                        </li> */}
                        {/* <li>
                          <div className="pr-info-card">
                            <p>discharge</p>
                            <h6>{combined?.is_discharge ? 'Yes' : 'No'}</h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>discharge reason</p>
                            <h6>{safeString(combined?.discharge_reason)}</h6>
                          </div>
                        </li> */}
                        {/* <li className="info-6">
                          <div className="pr-info-card">
                            <p>discharge reason Notes</p>
                            <h6>{safeString(combined?.discharge_note)}</h6>
                          </div>
                        </li> */}
                        <li>
                          <div className="pr-info-card">
                            <p>emergency contact name</p>
                            <h6>
                              <SafeText
                                value={combined?.emergency_contact_name}
                              />
                            </h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>emergency phone number</p>
                            <h6>
                              <SafeText
                                value={combined?.emergency_contact_number}
                              />
                            </h6>
                          </div>
                        </li>
                      </ul>

                      <hr />

                      <div className="dashboard-title has-button">
                        <h2 className="h3">Residential Information</h2>
                      </div>

                      <ul className="pr-info-wrap">
                        <li className="info-12">
                          <div className="pr-info-card">
                            <p>Address </p>
                            <h6>
                              {typeof combined?.address === 'object'
                                ? `${combined?.address?.street || ''}, ${combined?.address?.city || ''
                                }, ${combined?.address?.state || ''} ${combined?.address?.zip || ''
                                }`
                                : combined?.address || 'N/A'}
                            </h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>Country</p>
                            <h6>
                              <SafeText value={combined?.country} />
                            </h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>State</p>
                            <h6>
                              <SafeText value={combined?.state} />
                            </h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>City</p>
                            <h6>
                              <SafeText value={combined?.city} />
                            </h6>
                          </div>
                        </li>
                      </ul>
                    </Tab.Pane>

                    <Tab.Pane eventKey="medical">
                      <div className="dashboard-title has-button">
                        <h2 className="h3">Medical Information</h2>
                        <CustomButton
                          lable="Add Medical Data"
                          onClick={() => {
                            setIsEditingMedical(false);
                            setMedicalFormData({
                              medical_diagnosis_code: '',
                              medicaid_number: '',
                              medicare_number: '',
                              insurance: '',
                              insurance_number: '',
                              case_manager_name: '',
                              case_manager_number: '',
                              authorization_number: '',
                              allergies: false,
                            });
                            setMedicalModalShow(true);
                            // If a new entry is being added, it will be the last one in the array after saving
                            const newIndex =
                              combined?.medical_info?.length || 0;
                            // Set the new index to be selected after saving
                            setSelectedMedicalIndex(newIndex);
                          }}
                        />
                      </div>

                      {combined?.medical_info &&
                        combined.medical_info.length > 0 ? (
                        <div className="row">
                          <div className="data-label-row data-label-hover">
                            {combined.medical_info.map((info, index) => (
                              <div
                                key={index}
                                className={`data-label ${selectedMedicalIndex === index ? 'active' : ''
                                  }`}
                                onClick={() => setSelectedMedicalIndex(index)}
                                style={{ cursor: 'pointer' }}
                              >
                                <div className="d-flex justify-content-between">
                                  <label>
                                    medical diagnosis code {index + 1}:
                                  </label>
                                </div>
                                <p>
                                  {safeString(info.medical_diagnosis_code)}{' '}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {combined?.medical_info &&
                        combined.medical_info.length > 0 ? (
                        <ul className="pr-info-wrap info-nofit-col">
                          <li>
                            <div className="pr-info-card">
                              <p>medical diagnosis code</p>
                              <h6>
                                {safeString(
                                  combined?.medical_info?.[selectedMedicalIndex]
                                    ?.medical_diagnosis_code
                                )}
                              </h6>
                            </div>
                          </li>
                          <li>
                            <div className="pr-info-card">
                              <p>medicaid number</p>
                              <h6>
                                {safeString(
                                  combined?.medical_info?.[selectedMedicalIndex]
                                    ?.medicaid_number
                                )}
                              </h6>
                            </div>
                          </li>
                          <li>
                            <div className="pr-info-card">
                              <p>medicare number</p>
                              <h6>
                                <SafeText
                                  value={
                                    combined?.medical_info?.[
                                      selectedMedicalIndex
                                    ]?.medicare_number
                                  }
                                />
                              </h6>
                            </div>
                          </li>
                          <li>
                            <div className="pr-info-card">
                              <p>insurance</p>
                              <h6>
                                <SafeText
                                  value={
                                    combined?.medical_info?.[
                                      selectedMedicalIndex
                                    ]?.insurance
                                  }
                                />
                              </h6>
                            </div>
                          </li>
                          <li>
                            <div className="pr-info-card">
                              <p>insurance number</p>
                              <h6>
                                <SafeText
                                  value={
                                    combined?.medical_info?.[
                                      selectedMedicalIndex
                                    ]?.insurance_number
                                  }
                                />
                              </h6>
                            </div>
                          </li>
                          <li>
                            <div className="pr-info-card">
                              <p>case manager name</p>
                              <h6>
                                <SafeText
                                  value={
                                    combined?.medical_info?.[
                                      selectedMedicalIndex
                                    ]?.case_manager_name
                                  }
                                />
                              </h6>
                            </div>
                          </li>
                          <li>
                            <div className="pr-info-card">
                              <p>case manager number</p>
                              <h6>
                                <SafeText
                                  value={
                                    combined?.medical_info?.[
                                      selectedMedicalIndex
                                    ]?.case_manager_number
                                  }
                                />
                              </h6>
                            </div>
                          </li>
                          <li>
                            <div className="pr-info-card">
                              <p>authorization number</p>
                              <h6>
                                <SafeText
                                  value={
                                    combined?.medical_info?.[
                                      selectedMedicalIndex
                                    ]?.authorization_number
                                  }
                                />
                              </h6>
                            </div>
                          </li>
                          <li>
                            <div className="pr-info-card">
                              <p>allergies</p>
                              <h6>
                                {combined?.medical_info?.[selectedMedicalIndex]
                                  ?.allergies
                                  ? 'Yes'
                                  : 'No'}
                              </h6>
                            </div>
                          </li>
                        </ul>
                      ) : (
                        <p>No medical information available</p>
                      )}
                    </Tab.Pane>

                    <Tab.Pane eventKey="records">
                      <PatientRecordsTab patientId={id} />
                    </Tab.Pane>

                    <Tab.Pane eventKey="assessments">
                      <PatientAssessmentsTab patientId={id} />
                    </Tab.Pane>

                    <Tab.Pane eventKey="eligibility">
                      <PatientEligibilityTab patientId={id} />
                    </Tab.Pane>

                    <Tab.Pane eventKey="careplan">
                      <div className="dashboard-title has-button">
                        <h2 className="h3">Care Plans</h2>
                      </div>

                      <div className="pr-care-list">
                        <ul>
                          {combined?.careplan &&
                            combined.careplan.length > 0 ? (
                            combined.careplan.map((plan, index) => (
                              <li key={index}>
                                <div className="pr-care-dtls">
                                  <h6>
                                    {plan.care_plan_note ||
                                      plan.name ||
                                      plan.title ||
                                      'Care Plan'}
                                  </h6>
                                  <p>
                                    {plan.care_plan_frequency ||
                                      plan.frequency ||
                                      plan.schedule ||
                                      'As needed'}
                                    {plan.care_plan_type
                                      ? ` - ${plan.care_plan_type}`
                                      : ''}
                                  </p>
                                </div>
                                <div className="action-buttons">
                                  <Button
                                    variant="link"
                                    title="Edit care plan"
                                    onClick={() => handleClick(plan)}
                                  >
                                    <LuPencil />
                                  </Button>
                                </div>
                              </li>
                            ))
                          ) : (
                            <li>
                              <div className="pr-care-dtls">
                                <h6>No care plans available</h6>
                                <p>Add a care plan using the button below</p>
                              </div>
                            </li>
                          )}
                        </ul>
                      </div>

                      <CustomButton
                        lable="Add Task"
                        onClick={() => addTask()}
                      />
                    </Tab.Pane>

                    <Tab.Pane eventKey="evv">
                      <PatientEvvTab
                        patientId={id}
                        mutate={mutate}
                      />
                    </Tab.Pane>

                    <Tab.Pane eventKey="checklist">
                      <div className="dashboard-title">
                        <h2 className="h3">Checklist</h2>
                      </div>

                      {combined?.checklist && combined.checklist.length > 0 ? (
                        combined.checklist.map((item: ChecklistItem) => {
                          return (
                            <div key={item.id} className="mb-3">
                              <Form.Check
                                type="checkbox"
                                id={`checkbox-${item.id}`}
                                value={item.id}
                                label={item.checkpoint || 'Checklist item'}
                                className="mb-2"
                                checked={Boolean(item?.checkpoint_status)}
                                onChange={async e => {
                                  const url = getApiUrl(
                                    `/agency/change-check-list/${userid}?checklist_id=${item.id}`
                                  );

                                  await patch(url, {
                                    is_completed: e.target.checked,
                                  });

                                  mutate();
                                }}
                              />
                            </div>
                          );
                        })
                      ) : (
                        <p>No checklist items available</p>
                      )}

                      {/* Add checklist item input */}
                      <div className="mt-5 mb-4 d-flex">
                        <input
                          type="text"
                          className="form-control rounded-pill me-2"
                          placeholder="Add new item"
                          value={newChecklistItem}
                          onChange={e => setNewChecklistItem(e.target.value)}
                          onKeyPress={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddChecklistItem();
                            }
                          }}
                        />
                        <button
                          className="btn rounded-pill px-4"
                          style={{ backgroundColor: '#9667e0', color: '#fff' }}
                          onClick={handleAddChecklistItem}
                          disabled={
                            isSubmittingChecklist || !newChecklistItem.trim()
                          }
                        >
                          {isSubmittingChecklist ? 'Adding...' : 'Add'}
                        </button>
                      </div>
                    </Tab.Pane>
                  </Tab.Content>
                </Tab.Container>
              </div>
            </div>
          </div>
        </main>

        <Modal
          show={modalShow}
          onHide={() => setModalShow(false)}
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
                  <input type="file" />
                  <img src={ImagePath.docUpload} alt="docUpload" />
                  <p>Click or drop a picture here</p>
                </div>
              </div>
              <CustomButton lable="Upload" className="ss-btn-full" />
            </div>
          </Modal.Body>
        </Modal>

        <Modal
          show={modalShow2}
          onHide={() => setModalShow2(false)}
          aria-labelledby="contained-modal-title-vcenter"
          centered
          size="lg"
        >
          <Modal.Header closeButton>
            <h3>Add Task</h3>
          </Modal.Header>
          <Modal.Body>
            <div className="modal-form-wrap">
              <div className="row mb-3">
                <div className="col-12">
                  <Form.Group>
                    <Form.Label>
                      Task <span style={{ color: 'red' }}>*</span>
                    </Form.Label>
                    <Form.Select
                      value={carePlanFormData.service_id}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          service_id: e.target.value,
                        })
                      }
                    >
                      <option value="">Select a service</option>
                      {services.length > 0 ? (
                        services.map(service => (
                          <option key={service.id} value={service.id}>
                            {service.name}
                          </option>
                        ))
                      ) : (
                        <option disabled>Loading services...</option>
                      )}
                    </Form.Select>
                  </Form.Group>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-12">
                  <InputField
                    type="text"
                    placeholder="Enter task note"
                    id="care_plan_note"
                    name="care_plan_note"
                    label={<>Task Note <span style={{ color: 'red' }}>*</span></>}
                    value={carePlanFormData.care_plan_note}
                    onChange={e =>
                      setCarePlanFormData({
                        ...carePlanFormData,
                        care_plan_note: e.target.value,
                      })
                    }
                    className="form-control no-icon"
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <Form.Group>
                    <Form.Label>
                      Care Plan Type <span style={{ color: 'red' }}>*</span>
                    </Form.Label>
                    <Form.Select
                      value={carePlanFormData.care_plan_type}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          care_plan_type: e.target.value,
                        })
                      }
                    >
                      {typeOptions.map(type => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group>
                    <Form.Label>
                      Care Plan Frequency <span style={{ color: 'red' }}>*</span>
                    </Form.Label>
                    <Form.Select
                      value={carePlanFormData.care_plan_frequency}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          care_plan_frequency: e.target.value,
                        })
                      }
                    >
                      {frequencyOptions.map(frequency => (
                        <option key={frequency} value={frequency}>
                          {frequency}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <InputField
                    type="number"
                    placeholder="Enter duration in weeks"
                    id="care_plan_duration"
                    name="care_plan_duration"
                    label={<>Duration (weeks) <span style={{ color: 'red' }}>*</span></>}
                    value={carePlanFormData.care_plan_duration}
                    onChange={e =>
                      setCarePlanFormData({
                        ...carePlanFormData,
                        care_plan_duration: e.target.value,
                      })
                    }
                    className="form-control no-icon"
                    min="1"
                  />
                </div>
                <div className="col-md-6">
                  <Form.Group>
                    <Form.Label>Care Plan Status</Form.Label>
                    <Form.Select
                      value={carePlanFormData.care_plan_status}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          care_plan_status: e.target.value,
                        })
                      }
                    >
                      <option value="">Select status</option>
                      <option value="active">Active</option>
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                    </Form.Select>
                  </Form.Group>
                </div>
              </div>

              <div className="row mb-4">
                <div className="col-12">
                  <Form.Label>
                    Days of Week <span style={{ color: 'red' }}>*</span>
                  </Form.Label>
                  <div className="d-flex flex-wrap gap-3">
                    <Form.Check
                      type="checkbox"
                      id="monday"
                      label="Monday"
                      checked={carePlanFormData.is_monday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_monday: e.target.checked,
                        })
                      }
                    />
                    <Form.Check
                      type="checkbox"
                      id="tuesday"
                      label="Tuesday"
                      checked={carePlanFormData.is_tuesday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_tuesday: e.target.checked,
                        })
                      }
                    />
                    <Form.Check
                      type="checkbox"
                      id="wednesday"
                      label="Wednesday"
                      checked={carePlanFormData.is_wednesday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_wednesday: e.target.checked,
                        })
                      }
                    />
                    <Form.Check
                      type="checkbox"
                      id="thursday"
                      label="Thursday"
                      checked={carePlanFormData.is_thursday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_thursday: e.target.checked,
                        })
                      }
                    />
                    <Form.Check
                      type="checkbox"
                      id="friday"
                      label="Friday"
                      checked={carePlanFormData.is_friday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_friday: e.target.checked,
                        })
                      }
                    />
                    <Form.Check
                      type="checkbox"
                      id="saturday"
                      label="Saturday"
                      checked={carePlanFormData.is_saturday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_saturday: e.target.checked,
                        })
                      }
                    />
                    <Form.Check
                      type="checkbox"
                      id="sunday"
                      label="Sunday"
                      checked={carePlanFormData.is_sunday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_sunday: e.target.checked,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <CustomButton
                lable={isSubmittingCarePlan ? 'Adding...' : 'Add Task'}
                className="ss-btn-full"
                onClick={handleAddCarePlan}
                disabled={isSubmittingCarePlan}
              />
            </div>
          </Modal.Body>
        </Modal>

        <Modal
          show={editCarePlanModalShow}
          onHide={() => {
            setEditCarePlanModalShow(false);
            setSelectedCarePlan(null);
          }}
          aria-labelledby="contained-modal-title-vcenter"
          centered
          size="lg"
        >
          <Modal.Header closeButton>
            <h3>Edit Task</h3>
          </Modal.Header>
          <Modal.Body>
            <div className="modal-form-wrap">
              <div className="row mb-3">
                <div className="col-12">
                  <Form.Group>
                    <Form.Label>Task</Form.Label>
                    <Form.Select
                      value={carePlanFormData.service_id}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          service_id: e.target.value,
                        })
                      }
                    >
                      <option value="">Select a service</option>
                      {services.length > 0 ? (
                        services.map(service => (
                          <option key={service.id} value={service.id}>
                            {service.name}
                          </option>
                        ))
                      ) : (
                        <option disabled>Loading services...</option>
                      )}
                    </Form.Select>
                  </Form.Group>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-12">
                  <InputField
                    type="text"
                    placeholder="Enter task note"
                    id="edit_care_plan_note"
                    name="care_plan_note"
                    label="Task Note"
                    value={carePlanFormData.care_plan_note}
                    onChange={e =>
                      setCarePlanFormData({
                        ...carePlanFormData,
                        care_plan_note: e.target.value,
                      })
                    }
                    className="form-control no-icon"
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <Form.Group>
                    <Form.Label>Care Plan Type</Form.Label>
                    <Form.Select
                      value={carePlanFormData.care_plan_type}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          care_plan_type: e.target.value,
                        })
                      }
                    >
                      {typeOptions.map(type => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group>
                    <Form.Label>Care Plan Frequency</Form.Label>
                    <Form.Select
                      value={carePlanFormData.care_plan_frequency}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          care_plan_frequency: e.target.value,
                        })
                      }
                    >
                      {frequencyOptions.map(frequency => (
                        <option key={frequency} value={frequency}>
                          {frequency}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <InputField
                    type="number"
                    placeholder="Enter duration in weeks"
                    id="edit_care_plan_duration"
                    name="care_plan_duration"
                    label="Duration (weeks)"
                    value={carePlanFormData.care_plan_duration}
                    onChange={e =>
                      setCarePlanFormData({
                        ...carePlanFormData,
                        care_plan_duration: e.target.value,
                      })
                    }
                    className="form-control no-icon"
                    min="1"
                  />
                </div>
                <div className="col-md-6">
                  <Form.Group>
                    <Form.Label>Care Plan Status</Form.Label>
                    <Form.Select
                      value={carePlanFormData.care_plan_status}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          care_plan_status: e.target.value,
                        })
                      }
                    >
                      <option value="">Select status</option>
                      <option value="active">Active</option>
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                    </Form.Select>
                  </Form.Group>
                </div>
              </div>

              <div className="row mb-4">
                <div className="col-12">
                  <Form.Label>Days of Week</Form.Label>
                  <div className="d-flex flex-wrap gap-3">
                    <Form.Check
                      type="checkbox"
                      id="edit_monday"
                      label="Monday"
                      checked={carePlanFormData.is_monday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_monday: e.target.checked,
                        })
                      }
                    />
                    <Form.Check
                      type="checkbox"
                      id="edit_tuesday"
                      label="Tuesday"
                      checked={carePlanFormData.is_tuesday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_tuesday: e.target.checked,
                        })
                      }
                    />
                    <Form.Check
                      type="checkbox"
                      id="edit_wednesday"
                      label="Wednesday"
                      checked={carePlanFormData.is_wednesday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_wednesday: e.target.checked,
                        })
                      }
                    />
                    <Form.Check
                      type="checkbox"
                      id="edit_thursday"
                      label="Thursday"
                      checked={carePlanFormData.is_thursday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_thursday: e.target.checked,
                        })
                      }
                    />
                    <Form.Check
                      type="checkbox"
                      id="edit_friday"
                      label="Friday"
                      checked={carePlanFormData.is_friday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_friday: e.target.checked,
                        })
                      }
                    />
                    <Form.Check
                      type="checkbox"
                      id="edit_saturday"
                      label="Saturday"
                      checked={carePlanFormData.is_saturday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_saturday: e.target.checked,
                        })
                      }
                    />
                    <Form.Check
                      type="checkbox"
                      id="edit_sunday"
                      label="Sunday"
                      checked={carePlanFormData.is_sunday}
                      onChange={e =>
                        setCarePlanFormData({
                          ...carePlanFormData,
                          is_sunday: e.target.checked,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <CustomButton
                lable={
                  isSubmittingCarePlan ? 'Updating...' : 'Update Task'
                }
                className="ss-btn-full"
                onClick={handleEditCarePlan}
                disabled={isSubmittingCarePlan}
              />
            </div>
          </Modal.Body>
        </Modal>

        <Modal
          show={medicalModalShow}
          onHide={() => setMedicalModalShow(false)}
          aria-labelledby="contained-modal-title-vcenter"
          centered
          size="lg"
          className="medical-modal"
        >
          <Modal.Header closeButton>
            <h3>
              {isEditingMedical
                ? 'Edit Medical Information'
                : 'Add Medical Information'}
            </h3>
          </Modal.Header>
          <Modal.Body>
            <div className="modal-form-wrap">
              <div className="row mb-4">
                <div className="col-md-6">
                  <div>
                    <p className="mb-1">Medical Diagnosis Code</p>
                    <input
                      type="text"
                      className="form-control rounded-pill"
                      placeholder="Enter diagnosis code"
                      value={medicalFormData.medical_diagnosis_code}
                      onChange={e =>
                        setMedicalFormData({
                          ...medicalFormData,
                          medical_diagnosis_code: e.target.value,
                        })
                      }
                      id="medical_diagnosis_code"
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div>
                    <p className="mb-1">Medicaid Number</p>
                    <input
                      type="text"
                      className="form-control rounded-pill"
                      placeholder="Enter Medicaid number"
                      value={medicalFormData.medicaid_number}
                      onChange={e =>
                        setMedicalFormData({
                          ...medicalFormData,
                          medicaid_number: e.target.value,
                        })
                      }
                      id="medicaid_number"
                    />
                  </div>
                </div>
              </div>

              <div className="row mb-4">
                <div className="col-md-6">
                  <div>
                    <p className="mb-1">Medicare Number</p>
                    <input
                      type="text"
                      className="form-control rounded-pill"
                      placeholder="Enter Medicare number"
                      value={medicalFormData.medicare_number}
                      onChange={e =>
                        setMedicalFormData({
                          ...medicalFormData,
                          medicare_number: e.target.value,
                        })
                      }
                      id="medicare_number"
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div>
                    <p className="mb-1">Insurance</p>
                    <input
                      type="text"
                      className="form-control rounded-pill"
                      placeholder="Enter insurance"
                      value={medicalFormData.insurance}
                      onChange={e =>
                        setMedicalFormData({
                          ...medicalFormData,
                          insurance: e.target.value,
                        })
                      }
                      id="insurance"
                    />
                  </div>
                </div>
              </div>

              <div className="row mb-4">
                <div className="col-md-6">
                  <div>
                    <p className="mb-1">Insurance Number</p>
                    <input
                      type="text"
                      className="form-control rounded-pill"
                      placeholder="Enter insurance number"
                      value={medicalFormData.insurance_number}
                      onChange={e =>
                        setMedicalFormData({
                          ...medicalFormData,
                          insurance_number: e.target.value,
                        })
                      }
                      id="insurance_number"
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div>
                    <p className="mb-1">Case Manager Name</p>
                    <input
                      type="text"
                      className="form-control rounded-pill"
                      placeholder="Enter case manager name"
                      value={medicalFormData.case_manager_name}
                      onChange={e =>
                        setMedicalFormData({
                          ...medicalFormData,
                          case_manager_name: e.target.value,
                        })
                      }
                      id="case_manager_name"
                    />
                  </div>
                </div>
              </div>

              <div className="row mb-4">
                <div className="col-md-6">
                  <div>
                    <p className="mb-1">Case Manager Number</p>
                    <input
                      type="text"
                      className="form-control rounded-pill"
                      placeholder="Enter case manager number"
                      value={medicalFormData.case_manager_number}
                      onChange={e =>
                        setMedicalFormData({
                          ...medicalFormData,
                          case_manager_number: e.target.value,
                        })
                      }
                      id="case_manager_number"
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div>
                    <p className="mb-1">Authorization Number</p>
                    <input
                      type="text"
                      className="form-control rounded-pill"
                      placeholder="Enter authorization number"
                      value={medicalFormData.authorization_number}
                      onChange={e =>
                        setMedicalFormData({
                          ...medicalFormData,
                          authorization_number: e.target.value,
                        })
                      }
                      id="authorization_number"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <p className="mb-1">Has Allergies</p>
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="allergiesCheck"
                    checked={medicalFormData.allergies}
                    onChange={e =>
                      setMedicalFormData({
                        ...medicalFormData,
                        allergies: e.target.checked,
                      })
                    }
                  />
                  <label className="form-check-label" htmlFor="allergiesCheck">
                    Yes
                  </label>
                </div>
              </div>
              <div className="d-flex justify-content-between mt-4">
                <div>
                  <button
                    className="btn btn-secondary rounded-pill"
                    onClick={() => setMedicalModalShow(false)}
                  >
                    Cancel
                  </button>
                </div>
                <div>
                  <button
                    className="btn btn-primary rounded-pill"
                    onClick={() => {
                      // Here you'd call your API
                      const patientId = combined?.id || '';
                      const url = `${BASE_URL}/api/v1/agency/add-medical-diagnosis/${patientId}`;

                      post(url, medicalFormData)
                        .then(response => {
                          if (!response.isSuccess) {
                            throw new Error(
                              response.error || 'Failed to save medical data'
                            );
                          }

                          // Handle success
                          setMedicalModalShow(false);

                          // Refresh data using SWR's mutate function
                          mutate();
                        })
                        .catch(error => {
                          console.error('Error:', error);
                          toast.error(
                            error.message ||
                            'An error occurred while saving medical data'
                          );
                        });
                    }}
                  >
                    {isEditingMedical ? 'Update' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          </Modal.Body>
        </Modal>

        <Footer />
      </div>
    </div>
  );
};

export default PatientDetails;

// Function to safely convert a value to string for display
const safeString = (value: unknown): string => {
  // Handle undefined, null, or empty values
  if (value === undefined || value === null) {
    return 'N/A';
  }

  // Handle empty objects
  if (typeof value === 'object' && Object.keys(value as object).length === 0) {
    return 'N/A';
  }

  // Handle strings
  if (typeof value === 'string') {
    return value.trim() ? value : 'N/A';
  }

  // Handle numbers and booleans
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  // For complex objects that need explicit handling
  try {
    const str = JSON.stringify(value);
    return str === '{}' ? 'N/A' : str;
  } catch {
    return 'N/A';
  }
};

// SafeText component to render values safely
const SafeText: React.FC<{ value: unknown }> = ({ value }) => {
  return <>{safeString(value)}</>;
};

// --- Patient Records Tab Component ---
import { useRef } from 'react';
import { FaFileImage, FaFilePdf, FaFileWord } from 'react-icons/fa';
import DocumentUploadModal from '../../../components/caregivers/DocumentUploadModal';

function PatientRecordsTab({ patientId }: { patientId: string }) {
  const [folders, setFolders] = useState<any[]>([]);
  const [foldersLoading, setFoldersLoading] = useState(false);
  const [modalShow, setModalShow] = useState(false);
  const [foldername, setFoldername] = useState('');
  const [previewFile, setPreviewFile] = useState<any | null>(null);
  const [previewDoc, setPreviewDoc] = useState<boolean>(false);
  const [uploadedDoc, setUploadedDoc] = useState<boolean>(false);
  const [selectedid, setSelectedid] = useState<string | null>(null);
  const [selectedname, setSelectedName] = useState<string | null>(null);
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const currentRequestRef = useRef<AbortController | null>(null);

  // Helper functions
  const getExt = (filename: string) =>
    filename.split('.').pop()?.toLowerCase() || '';
  const getFileTypeIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    const themeColor = 'var(--primary-color)';
    const iconStyle = {
      fontSize: 48,
      color: themeColor,
      display: 'block',
      marginLeft: 0,
    };
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || ''))
      return <FaFileImage style={iconStyle} />;
    if (['pdf'].includes(ext || '')) return <FaFilePdf style={iconStyle} />;
    if (['doc', 'docx'].includes(ext || ''))
      return <FaFileWord style={iconStyle} />;
    return <FaFileImage style={iconStyle} />;
  };
  const renderPreview = (doc: any) => {
    const ext = getExt(doc.document_url || doc.document_name);
    const url = doc.document_url || doc.url;
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) {
      return (
        <img
          src={url}
          alt={doc.document_name}
          style={{ maxWidth: '100%', maxHeight: 400 }}
        />
      );
    }
    if (ext === 'pdf') {
      return (
        <iframe
          src={url}
          title={doc.document_name}
          style={{ width: '100%', height: 400, border: 0 }}
        />
      );
    }
    return (
      <div style={{ padding: 20 }}>
        Preview not available. Please download to view this file.
      </div>
    );
  };

  // Fetch folders
  const getFolders = async () => {
    setFoldersLoading(true);
    try {
      const url = getApiUrl(`/agency/category/records/folder`);
      const response = await get(url);
      setFolders(response?.data?.data?.folders || []);
    } catch {
      setFolders([]);
    } finally {
      setFoldersLoading(false);
    }
  };

  // Fetch files in a folder
  const getFiles = async () => {
    if (currentRequestRef.current) currentRequestRef.current.abort();
    const abortController = new AbortController();
    currentRequestRef.current = abortController;
    setLoading(true);
    setDocs([]);
    try {
      const url = getApiUrl(
        `/agency/category/records/folder/${selectedid}?user_id=${patientId}&page=1&page_size=100000000`
      );
      const response = await get(url);
      if (currentRequestRef.current === abortController) {
        setDocs(response?.data?.data?.documents || []);
        setLoading(false);
      }
    } catch (error: any) {
      if (error?.name !== 'AbortError') {
        setLoading(false);
      }
    } finally {
      if (currentRequestRef.current === abortController) {
        currentRequestRef.current = null;
      }
    }
  };

  useEffect(() => {
    getFolders();
  }, []);

  useEffect(() => {
    if (previewDoc) {
      setDocs([]);
      getFiles();
    }
  }, [previewDoc]);

  // Add folder logic
  const handleAddFolder = async () => {
    const url = getApiUrl(
      `/agency/category/records/folder?user_id=${patientId}`
    );
    const name = foldername.trim();
    if (!name) return;
    await post(url, { name });
    setModalShow(false);
    setFoldername('');
    getFolders();
  };

  return (
    <>
      {!previewDoc ? (
        <>
          <div className="dashboard-title has-button">
            <h2 className="h3">Patient Records</h2>
            <CustomButton
              lable="Add Folder"
              onClick={() => setModalShow(true)}
            />
          </div>
          <div className="row mb-20m">
            {foldersLoading ? (
              <div className="no-record">
                <div className="loading-indicator">Loading folders...</div>
              </div>
            ) : folders?.length > 0 ? (
              folders.map((doc: any) => (
                <div className="col-lg-3 col-md-6" key={doc.id}>
                  <div
                    className="pr-download-box"
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setPreviewDoc(true);
                      setSelectedid(doc.id);
                      setSelectedName(doc.name);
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
              ))
            ) : (
              <div className="no-record">No Folders Found!</div>
            )}
          </div>
          {/* Add Folder Modal */}
          <Modal
            show={modalShow}
            onHide={() => setModalShow(false)}
            size="lg"
            centered
          >
            <Modal.Header closeButton>
              <Modal.Title>Add Folder</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <input
                type="text"
                name="foldername"
                className="form-control"
                placeholder="Enter Folder Name"
                value={foldername}
                onChange={e => setFoldername(e.target.value)}
              />
            </Modal.Body>
            <Modal.Footer>
              <CustomButton
                lable="Close"
                className="btn-sm"
                onClick={() => setModalShow(false)}
              />
              <CustomButton
                lable="Add"
                className="btn-sm"
                onClick={handleAddFolder}
              />
            </Modal.Footer>
          </Modal>
        </>
      ) : (
        <>
          <div className="dashboard-title has-button">
            <h2 className="h3">Patient Records - {selectedname}</h2>
            <p>
              <CustomButton
                lable="Go Back"
                onClick={() => setPreviewDoc(false)}
                className="mx-2"
              />
              <CustomButton
                lable="Upload"
                onClick={() => setUploadedDoc(true)}
              />
            </p>
          </div>
          <div className="row mb-20m">
            {docs.length > 0 &&
              docs.map((doc: any) => (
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
                        {getFileTypeIcon(doc.document_url)}
                      </div>
                      <h6>{doc.document_name}</h6>
                      <p>{`${doc.document_size} MB`}</p>
                    </div>
                  </div>
                </div>
              ))}
            {docs.length === 0 && (
              <div className="no-record">
                {loading ? 'Loading...' : 'No Documents Found!'}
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
        userId={patientId || ''}
        docType="Records"
        key={`records-${patientId}`}
        url={`/agency/category/records/folder/${selectedid}?user_id=${patientId}`}
        mutate={previewDoc ? getFiles : getFolders}
      />
    </>
  );
}

// --- Patient Assessments Tab Component ---

function PatientAssessmentsTab({ patientId }: { patientId: string }) {
  const [folders, setFolders] = useState<any[]>([]);
  const [foldersLoading, setFoldersLoading] = useState(false);
  const [modalShow, setModalShow] = useState(false);
  const [foldername, setFoldername] = useState('');
  const [previewFile, setPreviewFile] = useState<any | null>(null);
  const [previewDoc, setPreviewDoc] = useState<boolean>(false);
  const [uploadedDoc, setUploadedDoc] = useState<boolean>(false);
  const [selectedid, setSelectedid] = useState<string | null>(null);
  const [selectedname, setSelectedName] = useState<string | null>(null);
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const currentRequestRef = useRef<AbortController | null>(null);

  // Helper functions
  const getExt = (filename: string) =>
    filename.split('.').pop()?.toLowerCase() || '';
  const getFileTypeIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    const themeColor = 'var(--primary-color)';
    const iconStyle = {
      fontSize: 48,
      color: themeColor,
      display: 'block',
      marginLeft: 0,
    };
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || ''))
      return <FaFileImage style={iconStyle} />;
    if (['pdf'].includes(ext || '')) return <FaFilePdf style={iconStyle} />;
    if (['doc', 'docx'].includes(ext || ''))
      return <FaFileWord style={iconStyle} />;
    return <FaFileImage style={iconStyle} />;
  };
  const renderPreview = (doc: any) => {
    const ext = getExt(doc.document_url || doc.document_name);
    const url = doc.document_url || doc.url;
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) {
      return (
        <img
          src={url}
          alt={doc.document_name}
          style={{ maxWidth: '100%', maxHeight: 400 }}
        />
      );
    }
    if (ext === 'pdf') {
      return (
        <iframe
          src={url}
          title={doc.document_name}
          style={{ width: '100%', height: 400, border: 0 }}
        />
      );
    }
    return (
      <div style={{ padding: 20 }}>
        Preview not available. Please download to view this file.
      </div>
    );
  };

  // Fetch folders
  const getFolders = async () => {
    setFoldersLoading(true);
    try {
      const url = getApiUrl(`/agency/category/assessments/folder`);
      const response = await get(url);
      setFolders(response?.data?.data?.folders || []);
    } catch {
      setFolders([]);
    } finally {
      setFoldersLoading(false);
    }
  };

  // Fetch files in a folder
  const getFiles = async () => {
    if (currentRequestRef.current) currentRequestRef.current.abort();
    const abortController = new AbortController();
    currentRequestRef.current = abortController;
    setLoading(true);
    setDocs([]);
    try {
      const url = getApiUrl(
        `/agency/category/assessments/folder/${selectedid}?user_id=${patientId}&page=1&page_size=100000000`
      );
      const response = await get(url);
      if (currentRequestRef.current === abortController) {
        setDocs(response?.data?.data?.documents || []);
        setLoading(false);
      }
    } catch (error: any) {
      if (error?.name !== 'AbortError') {
        setLoading(false);
      }
    } finally {
      if (currentRequestRef.current === abortController) {
        currentRequestRef.current = null;
      }
    }
  };

  useEffect(() => {
    getFolders();
  }, []);

  useEffect(() => {
    if (previewDoc) {
      setDocs([]);
      getFiles();
    }
  }, [previewDoc]);

  // Add folder logic
  const handleAddFolder = async () => {
    const url = getApiUrl(
      `/agency/category/assessments/folder?user_id=${patientId}`
    );
    const name = foldername.trim();
    if (!name) return;
    await post(url, { name });
    setModalShow(false);
    setFoldername('');
    getFolders();
  };

  return (
    <>
      {!previewDoc ? (
        <>
          <div className="dashboard-title has-button">
            <h2 className="h3">Patient Assessments</h2>
            <CustomButton
              lable="Add Folder"
              onClick={() => setModalShow(true)}
            />
          </div>
          <div className="row mb-20m">
            {foldersLoading ? (
              <div className="no-record">
                <div className="loading-indicator">Loading folders...</div>
              </div>
            ) : folders?.length > 0 ? (
              folders.map((doc: any) => (
                <div className="col-lg-3 col-md-6" key={doc.id}>
                  <div
                    className="pr-download-box"
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setPreviewDoc(true);
                      setSelectedid(doc.id);
                      setSelectedName(doc.name);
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
              ))
            ) : (
              <div className="no-record">No Folders Found!</div>
            )}
          </div>
          {/* Add Folder Modal */}
          <Modal
            show={modalShow}
            onHide={() => setModalShow(false)}
            size="lg"
            centered
          >
            <Modal.Header closeButton>
              <Modal.Title>Add Folder</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <input
                type="text"
                name="foldername"
                className="form-control"
                placeholder="Enter Folder Name"
                value={foldername}
                onChange={e => setFoldername(e.target.value)}
              />
            </Modal.Body>
            <Modal.Footer>
              <CustomButton
                lable="Close"
                className="btn-sm"
                onClick={() => setModalShow(false)}
              />
              <CustomButton
                lable="Add"
                className="btn-sm"
                onClick={handleAddFolder}
              />
            </Modal.Footer>
          </Modal>
        </>
      ) : (
        <>
          <div className="dashboard-title has-button">
            <h2 className="h3">Patient Assessments - {selectedname}</h2>
            <p>
              <CustomButton
                lable="Go Back"
                onClick={() => setPreviewDoc(false)}
                className="mx-2"
              />
              <CustomButton
                lable="Upload"
                onClick={() => setUploadedDoc(true)}
              />
            </p>
          </div>
          <div className="row mb-20m">
            {docs.length > 0 &&
              docs.map((doc: any) => (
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
                        {getFileTypeIcon(doc.document_url)}
                      </div>
                      <h6>{doc.document_name}</h6>
                      <p>{`${doc.document_size} MB`}</p>
                    </div>
                  </div>
                </div>
              ))}
            {docs.length === 0 && (
              <div className="no-record">
                {loading ? 'Loading...' : 'No Documents Found!'}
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
        userId={patientId || ''}
        docType="Assessments"
        key={`assessments-${patientId}`}
        url={`/agency/category/assessments/folder/${selectedid}?user_id=${patientId}`}
        mutate={previewDoc ? getFiles : getFolders}
      />
    </>
  );
}

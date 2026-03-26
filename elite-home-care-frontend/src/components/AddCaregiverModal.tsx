/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { useFormik, FormikErrors } from 'formik';
import CustomButton from './common/CustomButton';
import { Modal } from 'react-bootstrap';
import InputField from './common/InputField';
import DobDatePicker from './common/DobDatePicker';
import { AddUser, AddUserValues } from '../services/userService';
import {
  basicInfoSchema,
  addressInfoSchema,
  professionalInfoSchema,
  emergencyContactSchema,
} from '../validations/user';
import * as Yup from 'yup';

// Create personal preferences schema locally since it's not exported from validations/user
const personalPreferencesSchema = Yup.object({
  hobbies: Yup.string().optional(),
  long_term_goal: Yup.string().optional(),
  profile_picture_url: Yup.string().optional(),
});
import { toast } from 'react-hot-toast';
import { FaChevronLeft } from 'react-icons/fa';
import { FaChevronRight } from 'react-icons/fa';

// Initial values for the form
const initialValues: AddUserValues = {
  name: '',
  role: 'nurse', // Default role
  phone: '',
  email: '',
  date_of_birth: '',
  state: '',
  city: '',
  zipcode: '',
  lat: 0,
  lon: 0,
  street_address: '',
  country: '',
  gender: '',
  social_security_no: '',
  profile_picture_url: '',
  rating: 0,
  current_experience: 0,
  total_experience: 0,
  licence_type: '',
  licence_number: '0',
  rate_per_hour: 0,
  hobbies: '',
  long_term_goal: '',
  emergency_contact_name: '',
  emergency_contact_number: '0',
  emergency_contact_name_two: '',
  emergency_contact_number_two: '0',
  emergency_contact_name_three: '',
  emergency_contact_number_three: '0',
};

// Form step titles
const stepTitles = [
  'Basic Information',
  'Address Information',
  'Professional Information',
  'Emergency Contact',
  'Personal Preferences',
];

function AddCaregiverModal() {
  const [showModal, setShowModal] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle modal open/close
  const handleOpen = () => setShowModal(true);
  const handleClose = () => {
    formik.resetForm();
    setCurrentStep(0);
    setShowModal(false);
  };

  // Handle step navigation
  const handleNext = () => {
    const schema = [
      basicInfoSchema,
      addressInfoSchema,
      professionalInfoSchema,
      emergencyContactSchema,
      personalPreferencesSchema,
    ][currentStep];

    schema
      .validate(formik.values, { abortEarly: false })
      .then(() => {
        setCurrentStep(prev => Math.min(prev + 1, 4));
      })
      .catch(err => {
        // Set formik errors based on validation errors
        const errors: FormikErrors<AddUserValues> = {};
        err.inner.forEach((e: any) => {
          errors[e.path as keyof AddUserValues] = e.message;
        });
        console.log(errors);
        formik.setErrors(errors);
      });
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  // Formik setup
  const formik = useFormik({
    initialValues,
    onSubmit: async values => {
      setIsSubmitting(true);
      const data = { ...values, ssn: values.social_security_no };
      try {
        const success = await AddUser(data);
        if (success) {
          handleClose();
          toast.success('Caregiver added successfully!');
        }
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  // Listen for enter key to move to next step
  useEffect(() => {
    const handleKeyDown = (event: any) => {
      if (event.key === 'Enter' && currentStep < 4 && showModal) {
        event.preventDefault();
        handleNext();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, showModal]);

  // Form step components
  const renderStepIndicator = () => {
    return (
      <div className="step-indicator">
        {[0, 1, 2, 3, 4].map(step => (
          <div
            key={step}
            className={`step ${step === currentStep ? 'active' : ''} ${
              step < currentStep ? 'completed' : ''
            }`}
            onClick={() => step < currentStep && setCurrentStep(step)}
          >
            <div className="step-number">{step + 1}</div>
            <div className="step-title">{stepTitles[step]}</div>
          </div>
        ))}
      </div>
    );
  };

  // Basic Info Form (Step 1)
  const renderBasicInfoForm = () => {
    return (
      <div className="row">
        <div className="col-md-12">
          <InputField
            type="text"
            placeholder="Enter full name"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="name"
            name="name"
            label="Full Name"
            className={`form-control no-icon ${
              formik.touched.name && formik.errors.name ? 'is-invalid' : ''
            }`}
            errorMsg={formik.touched.name ? formik.errors.name : ''}
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter role"
            value={formik.values.role}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="role"
            name="role"
            label="Role"
            className={`form-control no-icon ${
              formik.touched.role && formik.errors.role ? 'is-invalid' : ''
            }`}
            errorMsg={formik.touched.role ? formik.errors.role : ''}
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="email"
            placeholder="Enter email address"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="email"
            name="email"
            label="Email Address"
            className={`form-control no-icon ${
              formik.touched.email && formik.errors.email ? 'is-invalid' : ''
            }`}
            errorMsg={formik.touched.email ? formik.errors.email : ''}
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="tel"
            placeholder="Enter phone number"
            value={formik.values.phone}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="phone"
            name="phone"
            label="Phone Number"
            className={`form-control no-icon ${
              formik.touched.phone && formik.errors.phone ? 'is-invalid' : ''
            }`}
            errorMsg={formik.touched.phone ? formik.errors.phone : ''}
          />
        </div>
        <div className="col-md-6">
          <DobDatePicker
            formik={formik as any}
            name="date_of_birth"
            label="Date of Birth"
            placeholder="MM-DD-YYYY"
          />
        </div>
        <div className="col-md-6">
          <div className="input-outer-wrap">
            <div className="form-group position-relative">
              <label htmlFor="gender">Gender</label>
              <select
                id="gender"
                name="gender"
                value={formik.values.gender}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`form-control no-icon ${
                  formik.touched.gender && formik.errors.gender
                    ? 'is-invalid'
                    : ''
                }`}
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {formik.touched.gender && formik.errors.gender && (
                <div className="invalid-feedback d-block">
                  {formik.errors.gender}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Address Information Form (Step 2)
  const renderAddressForm = () => {
    return (
      <div className="row">
        <div className="col-md-12">
          <InputField
            type="text"
            placeholder="Enter street address"
            value={formik.values.street_address}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="street_address"
            name="street_address"
            label="Street Address"
            className={`form-control no-icon ${
              formik.touched.street_address && formik.errors.street_address
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.street_address ? formik.errors.street_address : ''
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter city"
            value={formik.values.city}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="city"
            name="city"
            label="City"
            className={`form-control no-icon ${
              formik.touched.city && formik.errors.city ? 'is-invalid' : ''
            }`}
            errorMsg={formik.touched.city ? formik.errors.city : ''}
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter state"
            value={formik.values.state}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="state"
            name="state"
            label="State"
            className={`form-control no-icon ${
              formik.touched.state && formik.errors.state ? 'is-invalid' : ''
            }`}
            errorMsg={formik.touched.state ? formik.errors.state : ''}
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter country"
            value={formik.values.country}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="country"
            name="country"
            label="Country"
            className={`form-control no-icon ${
              formik.touched.country && formik.errors.country
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={formik.touched.country ? formik.errors.country : ''}
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="number"
            placeholder="Enter zipcode"
            value={
              formik.values.zipcode === ""
                ? ''
                : formik.values.zipcode.toString()
            }
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="zipcode"
            name="zipcode"
            label="Zipcode"
            className={`form-control no-icon ${
              formik.touched.zipcode && formik.errors.zipcode
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={formik.touched.zipcode ? formik.errors.zipcode : ''}
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="number"
            placeholder="Enter latitude (optional)"
            value={
              (formik.values.lat ?? 0) === 0
                ? ''
                : (formik.values.lat ?? 0).toString()
            }
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="lat"
            name="lat"
            label="Latitude (optional)"
            className="form-control no-icon"
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="number"
            placeholder="Enter longitude (optional)"
            value={
              (formik.values.lon ?? 0) === 0
                ? ''
                : (formik.values.lon ?? 0).toString()
            }
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="lon"
            name="lon"
            label="Longitude (optional)"
            className="form-control no-icon"
          />
        </div>
      </div>
    );
  };

  // Professional Information Form (Step 3)
  const renderProfessionalInfoForm = () => {
    return (
      <div className="row">
        <div className="col-md-12">
          <InputField
            type="text"
            placeholder="Enter social security number"
            value={formik.values.social_security_no}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="social_security_no"
            name="social_security_no"
            label="Social Security Number"
            className={`form-control no-icon ${
              formik.touched.social_security_no &&
              formik.errors.social_security_no
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.social_security_no
                ? formik.errors.social_security_no
                : ''
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter license type"
            value={formik.values.licence_type!}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="licence_type"
            name="licence_type"
            label="License Type"
            className={`form-control no-icon ${
              formik.touched.licence_type && formik.errors.licence_type
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.licence_type ? formik.errors.licence_type : ''
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="number"
            placeholder="Enter license number"
            value={
              (formik.values.licence_number ?? 0) === 0
                ? ''
                : (formik.values.licence_number ?? 0).toString()
            }
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="licence_number"
            name="licence_number"
            label="License Number"
            className={`form-control no-icon ${
              formik.touched.licence_number && formik.errors.licence_number
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.licence_number ? formik.errors.licence_number : ''
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="number"
            placeholder="Enter current experience (years)"
            value={
              (formik.values.current_experience ?? 0) === 0
                ? ''
                : (formik.values.current_experience ?? 0).toString()
            }
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="current_experience"
            name="current_experience"
            label="Current Experience (years)"
            className={`form-control no-icon ${
              formik.touched.current_experience &&
              formik.errors.current_experience
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.current_experience
                ? formik.errors.current_experience
                : ''
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="number"
            placeholder="Enter total experience (years)"
            value={
              (formik.values.total_experience ?? 0) === 0
                ? ''
                : (formik.values.total_experience ?? 0).toString()
            }
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="total_experience"
            name="total_experience"
            label="Total Experience (years)"
            className={`form-control no-icon ${
              formik.touched.total_experience && formik.errors.total_experience
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.total_experience
                ? formik.errors.total_experience
                : ''
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="number"
            placeholder="Enter rate per hour"
            value={
              (formik.values.rate_per_hour ?? 0) === 0
                ? ''
                : (formik.values.rate_per_hour ?? 0).toString()
            }
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="rate_per_hour"
            name="rate_per_hour"
            label="Rate Per Hour ($)"
            className={`form-control no-icon ${
              formik.touched.rate_per_hour && formik.errors.rate_per_hour
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.rate_per_hour ? formik.errors.rate_per_hour : ''
            }
          />
        </div>
      </div>
    );
  };

  // Emergency Contact Form (Step 4)
  const renderEmergencyContactForm = () => {
    return (
      <div className="row">
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter emergency contact name"
            value={formik.values.emergency_contact_name!}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="emergency_contact_name"
            name="emergency_contact_name"
            label="Emergency Contact Name"
            className={`form-control no-icon ${
              formik.touched.emergency_contact_name &&
              formik.errors.emergency_contact_name
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.emergency_contact_name
                ? formik.errors.emergency_contact_name
                : ''
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="number"
            placeholder="Enter emergency contact number"
            value={
              !formik.values.emergency_contact_number ||
              formik.values.emergency_contact_number === '0'
                ? ''
                : formik.values.emergency_contact_number
            }
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="emergency_contact_number"
            name="emergency_contact_number"
            label="Emergency Contact Number"
            className={`form-control no-icon ${
              formik.touched.emergency_contact_number &&
              formik.errors.emergency_contact_number
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.emergency_contact_number
                ? formik.errors.emergency_contact_number
                : ''
            }
          />
        </div>
      </div>
    );
  };

  // Personal Preferences Form (Step 5)
  const renderPersonalPreferencesForm = () => {
    return (
      <div className="row">
        <div className="col-md-12">
          <div className="input-outer-wrap">
            <div className="form-group position-relative">
              <label htmlFor="hobbies">Hobbies</label>
              <textarea
                id="hobbies"
                name="hobbies"
                value={formik.values.hobbies!}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="form-control no-icon"
                placeholder="Enter hobbies (optional)"
                rows={3}
              />
            </div>
          </div>
        </div>
        <div className="col-md-12">
          <div className="input-outer-wrap">
            <div className="form-group position-relative">
              <label htmlFor="long_term_goal">Long Term Goal</label>
              <textarea
                id="long_term_goal"
                name="long_term_goal"
                value={formik.values.long_term_goal!}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="form-control no-icon"
                placeholder="Enter long term goal (optional)"
                rows={3}
              />
            </div>
          </div>
        </div>
        <div className="col-md-12">
          <InputField
            type="text"
            placeholder="Profile picture URL (optional)"
            value={formik.values.profile_picture_url || ''}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="profile_picture_url"
            name="profile_picture_url"
            label="Profile Picture URL"
            className="form-control no-icon"
          />
        </div>
      </div>
    );
  };

  // Render current step form
  const renderStepForm = () => {
    switch (currentStep) {
      case 0:
        return renderBasicInfoForm();
      case 1:
        return renderAddressForm();
      case 2:
        return renderProfessionalInfoForm();
      case 3:
        return renderEmergencyContactForm();
      case 4:
        return renderPersonalPreferencesForm();
      default:
        return null;
    }
  };

  return (
    <>
      <CustomButton lable="Add Caregiver" onClick={handleOpen} />

      <Modal
        show={showModal}
        onHide={handleClose}
        centered
        size="lg"
        className="step-form-modal"
      >
        <Modal.Header closeButton>
          <h3>Add Caregiver - {stepTitles[currentStep]}</h3>
        </Modal.Header>
        <Modal.Body>
          <div className="step-form-container">
            {renderStepIndicator()}

            <form onSubmit={formik.handleSubmit}>
              <div className="modal-row modal-form-wrap">
                {renderStepForm()}
              </div>

              <div className="step-navigation">
                {currentStep > 0 && (
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={handlePrevious}
                  >
                    <FaChevronLeft /> Previous
                  </button>
                )}

                {currentStep < 4 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleNext}
                  >
                    Next <FaChevronRight />
                  </button>
                ) : (
                  <CustomButton
                    lable="Submit"
                    type="submit"
                    isSubmitting={isSubmitting}
                  />
                )}
              </div>
            </form>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default AddCaregiverModal;

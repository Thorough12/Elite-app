/* eslint-disable @typescript-eslint/no-explicit-any */
import { Modal } from 'react-bootstrap';
import { useState } from 'react';
import { FormikHelpers, useFormik } from 'formik';
import { AddMember, AddUserValues } from '../../../services/userService';
import toast from 'react-hot-toast';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import {
  step1ValidationSchema,
  step2ValidationSchema,
  step3ValidationSchema,
  step4ValidationSchema,
} from '../../../validations/user';
import { post } from '../../../utils/apiUtils';
import { ENDPOINTS, getApiUrl } from '../../../config/api';
import InputField from '../InputField';
import DobDatePicker from '../DobDatePicker';
import InputAutocomplete from '../InputAutocomplete';
import '../../../styles/google-places-fix.css';
import '../../common/modal.css';

interface Iprops {
  showModal: boolean;
  handleClose: () => void;
  ImagePath: Record<string, string>;
  mutate: () => void;
}

// Form step titles
const stepTitles = [
  'Basic Information',
  'Personal Details',
  'Professional Info',
  'Emergency Contact',
];

export default function EnhancedAddModal(props: Iprops) {
  const [currentStep, setCurrentStep] = useState(0);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const totalSteps = 4;

  const getInitialValues = (): Partial<AddUserValues> => {
    return {};
  };

  const formik = useFormik<Partial<AddUserValues>>({
    enableReinitialize: true,
    initialValues: getInitialValues(),
    onSubmit: async (values, helpers) => {
      // Add new
      setIsSubmitting(true);
      const result = await AddMember(
        values as AddUserValues,
        helpers as unknown as FormikHelpers<AddUserValues>
      );
      setIsSubmitting(false);
      if (result) {
        setCurrentStep(0);
        setFilePreview(null);
        props.handleClose();
        props.mutate();
      }
    },
    validationSchema:
      currentStep === 0
        ? step1ValidationSchema
        : currentStep === 1
          ? step2ValidationSchema
          : currentStep === 2
            ? step3ValidationSchema
            : step4ValidationSchema,
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type and size (max 5MB)
      if (!file.type.match('image.*')) {
        toast.error('Please select an image file (JPEG, PNG, etc.)');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File is too large. Maximum size is 5MB.');
        return;
      }
      // Upload image
      const formData = new FormData();
      formData.append('file', file);
      try {
        const response = await post(
          getApiUrl(ENDPOINTS.FILE.UPLOAD),
          formData,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
          }
        );
        if (response.isSuccess && response.data?.data?.image_url) {
          const imageUrl = response.data.data.image_url;
          setFilePreview(imageUrl);
          formik.setFieldValue('profile_picture_url', imageUrl);
        } else {
          // fallback error toast
          toast.error('Failed to upload image');
        }
      } catch {
        toast.error('Failed to upload image. Please try again.');
      }
    }
  };

  // Handle step navigation
  const handleNext = () => {
    const schema = [
      step1ValidationSchema,
      step2ValidationSchema,
      step3ValidationSchema,
      step4ValidationSchema,
    ][currentStep];

    schema
      .validate(formik.values, { abortEarly: false })
      .then(() => {
        if (currentStep < totalSteps - 1) {
          setCurrentStep(prev => prev + 1);
        } else {
          // Last step - submit form
          formik.submitForm();
        }
      })
      .catch(err => {
        // Set formik errors based on validation errors
        const errors: Record<string, string> = {};
        err.inner.forEach((error: { path: string; message: string }) => {
          errors[error.path] = error.message;
        });
        formik.setErrors(errors);

        // Show toast notification with validation errors
        const errorFields = Object.keys(errors);
        if (errorFields.length > 0) {
          // Touch all fields with errors to display error messages
          const touchedFields: { [key: string]: boolean } = {};
          errorFields.forEach(field => {
            touchedFields[field] = true;
          });
          formik.setTouched({ ...formik.touched, ...touchedFields }, false);
        }
      });
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  // Custom handler for numeric fields to prevent negative values
  const handleNumericChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    // Allow empty string for clearing
    if (value == '') {
      formik.setFieldValue(name, '');
      return;
    }

    let numValue = Number(value);

    // If it's not a valid number or negative, default to 0
    if (isNaN(numValue) || numValue < 0) {
      numValue = 0;
    }

    // Set the field value and then call formik handler
    formik.setFieldValue(name, numValue);
  };

  // Render Basic Information Form (Step 1)
  const renderBasicInfoForm = () => {
    return (
      <div className="row">
        <div className="col-lg-12">
          <div className="form-group position-relative">
            <label>Upload Profile Picture</label>
            <div className="ss-upload-wrapper">
              <input type="file" onChange={handleFileChange} accept="image/*" />
              {filePreview ? (
                <img
                  src={filePreview}
                  alt="Profile Preview"
                  style={{ maxHeight: '100px' }}
                />
              ) : (
                <>
                  <img src={props.ImagePath.imageUpload2} alt="Upload Icon" />
                  <p>Click or drop an image here</p>
                </>
              )}
            </div>
            {formik.errors.profile_picture_url &&
              formik.touched.profile_picture_url && (
                <div className="error-msg">
                  {formik.errors.profile_picture_url}
                </div>
              )}
          </div>
        </div>
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter full name"
            value={formik.values.name ?? ''}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="name"
            name="name"
            label="Full Name"
            className={`form-control no-icon ${
              formik.touched.name && formik.errors.name ? 'is-invalid' : ''
            }`}
            errorMsg={
              formik.touched.name && formik.errors.name
                ? formik.errors.name
                : undefined
            }
          />
        </div>
        <div className="col-md-6">
          <div className="form-group position-relative">
            <label htmlFor="role">Role</label>
            <select
              id="role"
              name="role"
              value={formik.values.role ?? ''}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`form-control no-icon ${
                formik.touched.role && formik.errors.role ? 'is-invalid' : ''
              }`}
            >
              <option value="">Select role</option>
              <option value="caregiver">Caregiver</option>
              <option value="scheduler">Scheduler</option>
              <option value="nurse">Nurse</option>
            </select>
            {formik.touched.role && formik.errors.role && (
              <div className="invalid-feedback d-block">
                {formik.errors.role}
              </div>
            )}
          </div>
        </div>
        <div className="col-md-6">
          <InputField
            type="tel"
            placeholder="Enter phone number"
            value={formik.values.phone ?? ''}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="phone"
            name="phone"
            label="Phone number"
            className={`form-control no-icon ${
              formik.touched.phone && formik.errors.phone ? 'is-invalid' : ''
            }`}
            errorMsg={
              formik.touched.phone && formik.errors.phone
                ? formik.errors.phone
                : undefined
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="email"
            placeholder="Enter email address"
            value={formik.values.email ?? ''}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="email"
            name="email"
            label="Email address"
            className={`form-control no-icon ${
              formik.touched.email && formik.errors.email ? 'is-invalid' : ''
            }`}
            errorMsg={
              formik.touched.email && formik.errors.email
                ? formik.errors.email
                : undefined
            }
          />
        </div>
        <div className="col-md-12">
          <InputField
            type="text"
            placeholder="Enter Social Security Number"
            value={formik.values.social_security_no ?? ''}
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
              formik.touched.social_security_no &&
              formik.errors.social_security_no
                ? formik.errors.social_security_no
                : undefined
            }
          />
        </div>
      </div>
    );
  };

  // Personal Details Form (Step 2)
  const renderPersonalDetailsForm = () => {
    return (
      <div className="row">
        <div className="col-md-6">
          <DobDatePicker
            formik={formik}
            name="date_of_birth"
            label="Date of Birth"
            placeholder="MM-DD-YYYY"
          />
        </div>
        <div className="col-md-6">
          <div className="form-group position-relative">
            <label htmlFor="gender">Gender</label>
            <select
              id="gender"
              name="gender"
              value={formik.values.gender ?? ''}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`form-control no-icon ${
                formik.touched.gender && formik.errors.gender
                  ? 'is-invalid'
                  : ''
              }`}
            >
              <option value="">Select gender</option>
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
        <div className="col-md-12">
          <InputAutocomplete
            id="address_autocomplete"
            name="address_autocomplete"
            label="Address"
            placeholder="Start typing your address..."
            value={formik.values.street_address ?? ''}
            errorMsg={
              (formik.touched.street_address && formik.errors.street_address) ||
              (formik.touched.city && formik.errors.city) ||
              (formik.touched.state && formik.errors.state) ||
              (formik.touched.country && formik.errors.country) ||
              (formik.touched.zipcode && formik.errors.zipcode?.toString())
                ? formik.errors.street_address ||
                  formik.errors.city ||
                  formik.errors.state ||
                  formik.errors.country ||
                  formik.errors.zipcode?.toString()
                : undefined
            }
            storePlaceData={true}
            onChange={e => {
              // Allow manual typing to update street_address
              formik.setFieldValue('street_address', e.target.value);
              // If user clears the address, also clear zipcode (and optionally other address fields)
              if (!e.target.value) {
                formik.setFieldValue('zipcode', undefined);
                formik.setFieldValue('city', '');
                formik.setFieldValue('state', '');
                formik.setFieldValue('country', '');
                formik.setFieldValue('lat', undefined);
                formik.setFieldValue('lon', undefined);
              }
            }}
            onPlaceSelected={place => {
              // Helper to extract address component by type
              const getComponent = (type: any) => {
                const comp = place.address_components?.find(c =>
                  c.types.includes(type)
                );
                return comp ? comp.long_name : '';
              };
              const street_number = getComponent('street_number');
              const route = getComponent('route');
              const street_address = [street_number, route]
                .filter(Boolean)
                .join(' ');
              const city =
                getComponent('locality') ||
                getComponent('administrative_area_level_2');
              const state = getComponent('administrative_area_level_1');
              const country = getComponent('country');
              const zipcode = getComponent('postal_code');
              const lat = place.geometry?.location?.lat();
              const lon = place.geometry?.location?.lng();
              formik.setFieldValue(
                'street_address',
                street_address || place.formatted_address || ''
              );
              formik.setFieldValue('city', city);
              formik.setFieldValue('state', state);
              formik.setFieldValue('country', country);
              // Set zipcode as number or undefined
              if (zipcode ) {
                formik.setFieldValue('zipcode', zipcode);
              } else {
                formik.setFieldValue('zipcode', undefined);
              }
              if (lat) formik.setFieldValue('lat', lat);
              if (lon) formik.setFieldValue('lon', lon);
            }}
          />
        </div>
      </div>
    );
  };

  // Professional Info Form (Step 3)
  const renderProfessionalInfoForm = () => {
    return (
      <div className="row">
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter license type"
            value={formik.values.licence_type ?? ''}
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
              formik.touched.licence_type && formik.errors.licence_type
                ? formik.errors.licence_type
                : undefined
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter license number"
            value={formik.values.licence_number ?? ''}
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
              formik.touched.licence_number && formik.errors.licence_number
                ? formik.errors.licence_number.toString()
                : undefined
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="number"
            min={0}
            placeholder="Enter experience in years"
            value={
              formik.values.total_experience !== undefined &&
              formik.values.total_experience !== null
                ? formik.values.total_experience.toString()
                : ''
            }
            onChange={handleNumericChange}
            onBlur={formik.handleBlur}
            id="total_experience"
            name="total_experience"
            label="Experience (years)"
            className={`form-control no-icon ${
              formik.touched.total_experience && formik.errors.total_experience
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.total_experience && formik.errors.total_experience
                ? formik.errors.total_experience.toString()
                : undefined
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="number"
            min={0}
            placeholder="Enter hourly rate"
            value={
              formik.values.rate_per_hour !== undefined &&
              formik.values.rate_per_hour !== null
                ? formik.values.rate_per_hour.toString()
                : ''
            }
            onChange={handleNumericChange}
            onBlur={formik.handleBlur}
            id="rate_per_hour"
            name="rate_per_hour"
            label="Hourly Rate ($)"
            className={`form-control no-icon ${
              formik.touched.rate_per_hour && formik.errors.rate_per_hour
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.rate_per_hour && formik.errors.rate_per_hour
                ? formik.errors.rate_per_hour.toString()
                : undefined
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="number"
            min={0}
            max={5}
            placeholder="Enter rating (0-5)"
            value={
              formik.values.rating !== undefined &&
              formik.values.rating !== null
                ? formik.values.rating.toString()
                : ''
            }
            onChange={e => {
              const val = e.target.value;
              // Allow empty string for clearing
              if (val === '') {
                formik.setFieldValue('rating', '');
                return;
              }
              let num = Number(val);
              if (isNaN(num)) num = 0;
              if (num < 0) num = 0;
              if (num > 5) num = 5;
              formik.setFieldValue('rating', num);
            }}
            onBlur={formik.handleBlur}
            id="rating"
            name="rating"
            label="Rating (0-5)"
            className={`form-control no-icon ${
              formik.touched.rating && formik.errors.rating ? 'is-invalid' : ''
            }`}
            errorMsg={
              formik.touched.rating && formik.errors.rating
                ? formik.errors.rating.toString()
                : undefined
            }
          />
        </div>
        <div className="col-md-6">
          <div className="form-group position-relative">
            <label htmlFor="hobbies">Hobbies</label>
            <textarea
              id="hobbies"
              name="hobbies"
              value={formik.values.hobbies ?? ''}
              onChange={e => {
                const maxLength = 200;
                if (e.target.value.length <= maxLength) {
                  formik.handleChange(e);
                }
              }}
              onBlur={formik.handleBlur}
              className={`form-control ${
                formik.touched.hobbies && formik.errors.hobbies
                  ? 'is-invalid'
                  : ''
              }`}
              placeholder="Enter hobbies"
              rows={3}
              maxLength={200}
            ></textarea>
            {formik.touched.hobbies && formik.errors.hobbies && (
              <div className="invalid-feedback d-block">
                {formik.errors.hobbies}
              </div>
            )}
          </div>
        </div>
        <div className="col-md-6">
          <div className="form-group position-relative">
            <label htmlFor="long_term_goal">Long Term Goals</label>
            <textarea
              id="long_term_goal"
              name="long_term_goal"
              value={formik.values.long_term_goal ?? ''}
              onChange={e => {
                const maxLength = 200;
                if (e.target.value.length <= maxLength) {
                  formik.handleChange(e);
                }
              }}
              onBlur={formik.handleBlur}
              className={`form-control ${
                formik.touched.long_term_goal && formik.errors.long_term_goal
                  ? 'is-invalid'
                  : ''
              }`}
              placeholder="Enter long term goals"
              rows={3}
              maxLength={200}
            ></textarea>
            {formik.touched.long_term_goal && formik.errors.long_term_goal && (
              <div className="invalid-feedback d-block">
                {formik.errors.long_term_goal}
              </div>
            )}
          </div>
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
            value={formik.values.emergency_contact_name ?? ''}
            onChange={e => {
              // Only allow letters and spaces
              const value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
              formik.setFieldValue('emergency_contact_name', value);
            }}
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
              formik.touched.emergency_contact_name &&
              formik.errors.emergency_contact_name
                ? formik.errors.emergency_contact_name
                : undefined
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="tel"
            placeholder="Enter emergency contact number"
            value={
              formik.values.emergency_contact_number !== undefined &&
              formik.values.emergency_contact_number !== null
                ? formik.values.emergency_contact_number.toString()
                : ''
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
              formik.touched.emergency_contact_number &&
              formik.errors.emergency_contact_number
                ? formik.errors.emergency_contact_number.toString()
                : undefined
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter emergency contact name 2"
            value={formik.values.emergency_contact_name_two ?? ''}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="emergency_contact_name_two"
            name="emergency_contact_name_two"
            label="Emergency Contact Name 2"
            className="form-control no-icon"
            errorMsg={
              formik.touched.emergency_contact_name_two &&
              formik.errors.emergency_contact_name_two
                ? formik.errors.emergency_contact_name_two
                : undefined
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="tel"
            placeholder="Enter emergency contact number 2"
            value={
              formik.values.emergency_contact_number_two !== undefined &&
              formik.values.emergency_contact_number_two !== null
                ? formik.values.emergency_contact_number_two.toString()
                : ''
            }
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="emergency_contact_number_two"
            name="emergency_contact_number_two"
            label="Emergency Contact Number 2"
            className="form-control no-icon"
            errorMsg={
              formik.touched.emergency_contact_number_two &&
              formik.errors.emergency_contact_number_two
                ? formik.errors.emergency_contact_number_two.toString()
                : undefined
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter emergency contact name"
            value={formik.values.emergency_contact_name_three ?? ''}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="emergency_contact_name_three"
            name="emergency_contact_name_three"
            label="Emergency Contact Name 3"
            className="form-control no-icon"
            errorMsg={
              formik.touched.emergency_contact_name_three &&
              formik.errors.emergency_contact_name_three
                ? formik.errors.emergency_contact_name_three
                : undefined
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="tel"
            placeholder="Enter emergency contact number 3"
            value={
              formik.values.emergency_contact_number_three !== undefined &&
              formik.values.emergency_contact_number_three !== null
                ? formik.values.emergency_contact_number_three.toString()
                : ''
            }
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="emergency_contact_number_three"
            name="emergency_contact_number_three"
            label="Emergency Contact Number 3"
            className="form-control no-icon"
            errorMsg={
              formik.touched.emergency_contact_number_three &&
              formik.errors.emergency_contact_number_three
                ? formik.errors.emergency_contact_number_three.toString()
                : undefined
            }
          />
        </div>
      </div>
    );
  };

  return (
    <Modal show={props.showModal} onHide={props.handleClose} centered size="lg" className='add_member_modal'>
      <Modal.Header closeButton>
        <h3>Add Member</h3>
      </Modal.Header>
      <Modal.Body>
        <div className="stepper-wrapper">
          <div className="stepper-progress">
            {stepTitles.map((title, index) => (
              <div
                key={index}
                className={`stepper-step ${
                  index <= currentStep ? 'active' : ''
                }`}
                onClick={() => index < currentStep && setCurrentStep(index)}
                style={{ cursor: index < currentStep ? 'pointer' : 'default' }}
              >
                <div className="step-counter">{index + 1}</div>
                <div className="step-name">{title}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="form-content">
          {currentStep === 0 && renderBasicInfoForm()}
          {currentStep === 1 && renderPersonalDetailsForm()}
          {currentStep === 2 && renderProfessionalInfoForm()}
          {currentStep === 3 && renderEmergencyContactForm()}
        </div>
        <div className="d-flex justify-content-between mt-4">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={handlePrevious}
            disabled={currentStep === 0}
          >
            <FaChevronLeft className="me-1" /> Previous
          </button>
          {currentStep < 3 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleNext}
            >
              Next <FaChevronRight className="ms-1" />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleNext}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </button>
          )}
        </div>
      </Modal.Body>
    </Modal>
  );
}

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { useFormik, FormikErrors } from 'formik';
import * as Yup from 'yup';
import { Modal } from 'react-bootstrap';
import InputField from './common/InputField';
import DobDatePicker from './common/DobDatePicker';
import CustomButton from './common/CustomButton';
import { post } from '../utils/apiUtils';
import { getApiUrl, ENDPOINTS } from '../config/api';
import InputAutocomplete from './common/InputAutocomplete';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import './common/modal.css';
import '../styles/google-places-fix.css';
import toast from 'react-hot-toast';

// Define interface for AddClientValues request
export interface AddClientValues {
  name: string;
  phone: string;
  email: string;
  date_of_birth: string;
  state: string;
  city: string;
  zipcode: string;
  lat: string;
  lon: string;
  street_address: string;
  country: string;
  gender: string;
  profile_picture_url: string;
  referal_source: string;
  payer_source: string;
  weekly_hours: string;
  ideal_schedule: string;
  is_smoking: string;
  no_family_members: string;
  first_time_agency: string;
  prior_agency_expe: string;
  is_discharge: string;
  discharge_reason: string;
  discharge_note: string;
  emergency_contact_name: string;
  emergency_contact_number: string;
  emergency_contact_name_two: string;
  emergency_contact_number_two: string;
  emergency_contact_name_three: string;
  emergency_contact_number_three: string;
  user_description: string;
}

// Initial values for the form
const initialValues: AddClientValues = {
  name: '',
  phone: '',
  email: '',
  date_of_birth: '',
  state: '',
  city: '',
  zipcode: '',
  lat: '',
  lon: '',
  street_address: '',
  country: '',
  gender: '',
  profile_picture_url: '',
  referal_source: '',
  payer_source: '',
  weekly_hours: '',
  ideal_schedule: '',
  is_smoking: '',
  no_family_members: '',
  first_time_agency: '',
  prior_agency_expe: '',
  is_discharge: '',
  discharge_reason: '',
  discharge_note: '',
  emergency_contact_name: '',
  emergency_contact_number: '',
  emergency_contact_name_two: '',
  emergency_contact_number_two: '',
  emergency_contact_name_three: '',
  emergency_contact_number_three: '',
  user_description: '',
};

// Form step titles
const stepTitles = [
  'Basic Information',
  'Address Information',
  'Client Preferences',
  'Emergency Contact',
];

// Validation schemas
const basicInfoSchema = Yup.object({
  name: Yup.string().required('Name is required'),
  phone: Yup.string().required('Phone number is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  date_of_birth: Yup.string().required('Date of birth is required'),
  gender: Yup.string().required('Gender is required'),
});

const addressInfoSchema = Yup.object({
  street_address: Yup.string().required('Street address is required'),
  city: Yup.string().required('City is required'),
  state: Yup.string().required('State is required'),
  country: Yup.string().required('Country is required'),
  zipcode: Yup.string().required('Zipcode is required'),
  lat: Yup.string().optional(),
  lon: Yup.string().optional(),
});

const clientPreferencesSchema = Yup.object({
  referal_source: Yup.string().optional(),
  payer_source: Yup.string().optional(),
  weekly_hours: Yup.string().optional(),
  ideal_schedule: Yup.string().optional(),
  // is_smoking field and related UI are currently disabled, so no validation
  no_family_members: Yup.string().optional(),
  // Make all client preference fields optional so this step
  // does not block navigation to the next step
  first_time_agency: Yup.string().optional(),
  prior_agency_expe: Yup.string().optional(),
  // is_discharge and related fields are commented out in the UI
  // so keep them optional to avoid validation errors
  is_discharge: Yup.string().optional(),
  discharge_reason: Yup.string().optional(),
  discharge_note: Yup.string().optional(),
  user_description: Yup.string().optional(),
});

const emergencyContactSchema = Yup.object({
  emergency_contact_name: Yup.string().optional(),
  emergency_contact_number: Yup.string().optional(),
  emergency_contact_name_two: Yup.string().optional(),
  emergency_contact_number_two: Yup.string().optional(),
  emergency_contact_name_three: Yup.string().optional(),
  emergency_contact_number_three: Yup.string().optional(),
});

interface AddClientModalProps {
  mutate?: () => void;
}

function AddClientModal({ mutate }: AddClientModalProps) {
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
      clientPreferencesSchema,
      emergencyContactSchema,
    ][currentStep];

    schema
      .validate(formik.values, { abortEarly: false })
      .then(() => {
        setCurrentStep(prev => Math.min(prev + 1, 3));
      })
      .catch(err => {
        // Set formik errors based on validation errors
        const errors: FormikErrors<AddClientValues> = {};
        err.inner.forEach((e: any) => {
          errors[e.path as keyof AddClientValues] = e.message;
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

  // Handle form submission
  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      // Validate all form schemas
      const schemas = [
        basicInfoSchema,
        addressInfoSchema,
        clientPreferencesSchema,
        emergencyContactSchema,
      ];

      // Validate all schemas to ensure complete data
      for (const schema of schemas) {
        try {
          await schema.validate(formik.values, { abortEarly: false });
        } catch (err: any) {
          // Set formik errors based on validation errors
          const errors: FormikErrors<AddClientValues> = {};
          err.inner.forEach((e: any) => {
            errors[e.path as keyof AddClientValues] = e.message;
          });
          formik.setErrors({ ...formik.errors, ...errors });

          // Show toast notification with specific validation errors
          toast.error(
            'Please complete all required information before submitting'
          );

          // Touch all fields with errors to display error messages
          const touchedFields: { [key: string]: boolean } = {};
          Object.keys(errors).forEach(field => {
            touchedFields[field] = true;
          });
          formik.setTouched({ ...formik.touched, ...touchedFields }, false);

          // Go back to the step with errors
          for (let i = 0; i < schemas.length; i++) {
            try {
              await schemas[i].validate(formik.values, { abortEarly: false });
            } catch {
              // If validation fails for this step, move to it and stop submission
              setCurrentStep(i);
              toast.error(`Please complete the "${stepTitles[i]}" section`);
              setIsSubmitting(false);
              return;
            }
          }

          setIsSubmitting(false);
          return;
        }
      }

      // Submit all values
      const { data, isSuccess } = await post(
        getApiUrl(ENDPOINTS.AGENCY.CLIENTS.ADD),
        formik.values
      );

      if (isSuccess && data) {
        handleClose();
        if (mutate) mutate();
      } else {
        toast.error('Failed to add client. Please try again.');
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'An unexpected error occurred';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Set up formik
  const formik = useFormik({
    initialValues,
    onSubmit: handleSubmit,
  });

  // Basic Information Form (Step 1)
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
            type="email"
            placeholder="Enter email"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="email"
            name="email"
            label="Email"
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
            formik={formik}
            name="date_of_birth"
            label="Date of Birth"
            placeholder="MM-DD-YYYY"
          />
        </div>
        <div className="col-md-6">
          <div className="form-group">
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
    );
  };

  // Address Information Form (Step 2)
  const renderAddressForm = () => {
    return (
      <div className="row">
        <div className="col-md-12">
          <InputAutocomplete
            label="Street Address"
            id="street_address"
            name="street_address"
            placeholder="Start typing your address..."
            value={formik.values.street_address}
            onChange={e => {
              formik.handleChange(e);
              // If place data is available from Google Places API
              if ('placeData' in e.target && e.target.placeData) {
                const place = e.target
                  .placeData as google.maps.places.PlaceResult;

                // Initialize components
                let city = '';
                let state = '';
                let country = '';
                let zipcode = '';
                let lat = '';
                let lon = '';
                let street_address = formik.values.street_address; // Default to current value

                // Update street_address from formatted_address if available
                if (place.formatted_address) {
                  street_address = place.formatted_address;
                }

                // Extract coordinates
                if (place.geometry && place.geometry.location) {
                  lat = place.geometry.location.lat().toString();
                  lon = place.geometry.location.lng().toString();
                }

                // Extract address components
                if (place.address_components) {
                  for (const component of place.address_components) {
                    const types = component.types;

                    if (types.includes('locality')) {
                      city = component.long_name;
                    }
                    if (types.includes('administrative_area_level_1')) {
                      state = component.long_name;
                    }
                    if (types.includes('country')) {
                      country = component.long_name;
                    }
                    if (types.includes('postal_code')) {
                      zipcode = component.long_name;
                    }
                  }
                }

                // Set formik values for all address fields
                formik.setValues({
                  ...formik.values,
                  street_address, // Update street_address with formatted address
                  city,
                  state,
                  country,
                  zipcode,
                  lat,
                  lon,
                });
              }
            }}
            onBlur={formik.handleBlur}
            className={`${
              formik.touched.street_address && formik.errors.street_address
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.street_address ? formik.errors.street_address : ''
            }
            leftIcon={{ type: 'fa', name: 'FaMapMarkerAlt' }}
            storePlaceData={true}
          />
        </div>

        {/* Hidden address fields filled by autocomplete */}
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="City"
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
            placeholder="State"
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
            placeholder="Country"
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
            type="text"
            placeholder="Zipcode"
            value={formik.values.zipcode}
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

        {/* Hidden fields for coordinates */}
        <input
          type="hidden"
          name="lat"
          id="lat"
          value={formik.values.lat}
          onChange={formik.handleChange}
        />
        <input
          type="hidden"
          name="lon"
          id="lon"
          value={formik.values.lon}
          onChange={formik.handleChange}
        />
      </div>
    );
  };

  // Client Preferences Form (Step 3)
  const renderClientPreferencesForm = () => {
    return (
      <div className="row">
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter referral source"
            value={formik.values.referal_source}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="referal_source"
            name="referal_source"
            label="Referral Source"
            className={`form-control no-icon ${
              formik.touched.referal_source && formik.errors.referal_source
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.referal_source ? formik.errors.referal_source : ''
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter payer source"
            value={formik.values.payer_source}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="payer_source"
            name="payer_source"
            label="Payer Source"
            className={`form-control no-icon ${
              formik.touched.payer_source && formik.errors.payer_source
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.payer_source ? formik.errors.payer_source : ''
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter weekly hours"
            value={formik.values.weekly_hours}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="weekly_hours"
            name="weekly_hours"
            label="Weekly Hours"
            className={`form-control no-icon ${
              formik.touched.weekly_hours && formik.errors.weekly_hours
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.weekly_hours ? formik.errors.weekly_hours : ''
            }
          />
        </div>
        <div className="col-md-6">
          <InputField
            type="text"
            placeholder="Enter ideal schedule"
            value={formik.values.ideal_schedule}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="ideal_schedule"
            name="ideal_schedule"
            label="Ideal Schedule"
            className={`form-control no-icon ${
              formik.touched.ideal_schedule && formik.errors.ideal_schedule
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.ideal_schedule ? formik.errors.ideal_schedule : ''
            }
          />
        </div>
        {/* <div className="col-md-6">
          <div className="form-group">
            <label htmlFor="is_smoking">Is Smoking?</label>
            <select
              id="is_smoking"
              name="is_smoking"
              value={formik.values.is_smoking}
              onChange={e => {
                formik.handleChange(e);
              }}
              onBlur={formik.handleBlur}
              className={`form-control no-icon ${
                formik.touched.is_smoking && formik.errors.is_smoking
                  ? 'is-invalid'
                  : ''
              }`}
            >
              <option value="">Select</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            {formik.touched.is_smoking && formik.errors.is_smoking && (
              <div className="invalid-feedback d-block">
                {formik.errors.is_smoking}
              </div>
            )}
          </div>
        </div> */}
        <div className="col-md-6">
          {/* <InputField
            type="text"
            placeholder="Enter number of family members"
            value={formik.values.no_family_members}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="no_family_members"
            name="no_family_members"
            label="Number of Family Members"
            className={`form-control no-icon ${
              formik.touched.no_family_members &&
              formik.errors.no_family_members
                ? "is-invalid"
                : ""
            }`}
            errorMsg={
              formik.touched.no_family_members
                ? formik.errors.no_family_members
                : ""
            }
          /> */}
          <div className="form-group">
            <label htmlFor="no_family_members">
              How Many People Live with Member
            </label>
            <select
              id="no_family_members"
              name="no_family_members"
              value={formik.values.no_family_members}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`form-control no-icon ${
                formik.touched.no_family_members &&
                formik.errors.no_family_members
                  ? 'is-invalid'
                  : ''
              }`}
            >
              <option value="">Select</option>
              {Array.from({ length: 10 }, (_, index) => (
                <option key={index + 1} value={index + 1}>
                  {index + 1}
                </option>
              ))}
            </select>
            {formik.touched.no_family_members &&
              formik.errors.no_family_members && (
                <div className="invalid-feedback d-block">
                  {formik.errors.no_family_members}
                </div>
              )}
          </div>
        </div>
        <div className="col-md-6">
          <div className="form-group">
            <label htmlFor="first_time_agency">First Time Using Agency?</label>
            <select
              id="first_time_agency"
              name="first_time_agency"
              value={formik.values.first_time_agency}
              onChange={e => {
                const value = e.target.value;
                formik.handleChange(e);
                // If first time agency is yes, clear prior agency experience to N/A
                if (value === 'yes') {
                  formik.setFieldValue('prior_agency_expe', 'N/A');
                } else if (value === 'no') {
                  // If no, allow entering experience (clear placeholder)
                  formik.setFieldValue('prior_agency_expe', '');
                }
              }}
              onBlur={formik.handleBlur}
              className={`form-control no-icon ${
                formik.touched.first_time_agency &&
                formik.errors.first_time_agency
                  ? 'is-invalid'
                  : ''
              }`}
            >
              <option value="">Select</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            {formik.touched.first_time_agency &&
              formik.errors.first_time_agency && (
                <div className="invalid-feedback d-block">
                  {formik.errors.first_time_agency}
                </div>
              )}
          </div>
        </div>
        {formik.values.first_time_agency === 'no' && (
          <div className="col-md-6">
            <InputField
              type="text"
              placeholder="Enter prior agency experience"
              value={formik.values.prior_agency_expe}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              id="prior_agency_expe"
              name="prior_agency_expe"
              label="Prior Agency Experience"
              className="form-control no-icon"
            />
          </div>
        )}
        {/* <div className="col-md-6">
          <div className="form-group">
            <label htmlFor="is_discharge">Is Discharge?</label>
            <select
              id="is_discharge"
              name="is_discharge"
              value={formik.values.is_discharge}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`form-control no-icon ${
                formik.touched.is_discharge && formik.errors.is_discharge
                  ? 'is-invalid'
                  : ''
              }`}
            >
              <option value="">Select</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            {formik.touched.is_discharge && formik.errors.is_discharge && (
              <div className="invalid-feedback d-block">
                {formik.errors.is_discharge}
              </div>
            )}
          </div>
        </div>
        {formik.values.is_discharge === 'yes' && (
          <div className="col-md-6">
            <InputField
              type="text"
              placeholder="Enter discharge reason"
              value={formik.values.discharge_reason}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              id="discharge_reason"
              name="discharge_reason"
              label="Discharge Reason"
              className={`form-control no-icon ${
                formik.touched.discharge_reason &&
                formik.errors.discharge_reason
                  ? 'is-invalid'
                  : ''
              }`}
              errorMsg={
                formik.touched.discharge_reason
                  ? formik.errors.discharge_reason
                  : ''
              }
            />
          </div>
        )}
        {formik.values.is_discharge === 'yes' && (
          <div className="col-md-12">
            <div className="form-group">
              <label htmlFor="discharge_note">Discharge Note</label>
              <textarea
                id="discharge_note"
                name="discharge_note"
                placeholder="Enter discharge note"
                value={formik.values.discharge_note}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="form-control"
                rows={3}
              />
            </div>
          </div>
        )} */}
        <div className="col-md-12">
          <div className="form-group">
            <label htmlFor="user_description">Client Description</label>
            <textarea
              id="user_description"
              name="user_description"
              placeholder="Enter client description"
              value={formik.values.user_description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="form-control"
              rows={3}
            />
          </div>
        </div>
      </div>
    );
  };

  // Emergency Contact Form (Step 4)
  const renderEmergencyContactForm = () => {
    return (
      <>
        <div className="row">
          <div className="col-md-6">
            <InputField
              type="text"
              placeholder="Enter emergency contact name one"
              value={formik.values.emergency_contact_name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              id="emergency_contact_name"
              name="emergency_contact_name"
              label="Emergency Contact Name 1"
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
              type="text"
              placeholder="Enter emergency contact number one"
              value={formik.values.emergency_contact_number}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              id="emergency_contact_number"
              name="emergency_contact_number"
              label="Emergency Contact Number 1"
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
        <div className="row">
          <div className="col-md-6">
            <InputField
              type="text"
              placeholder="Enter emergency contact name 2"
              value={formik.values.emergency_contact_name_two}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              id="emergency_contact_name_two"
              name="emergency_contact_name_two"
              label="Emergency Contact Name Two"
              className={`form-control no-icon ${
                formik.touched.emergency_contact_name_two &&
                formik.errors.emergency_contact_name_two
                  ? 'is-invalid'
                  : ''
              }`}
              errorMsg={
                formik.touched.emergency_contact_name_two
                  ? formik.errors.emergency_contact_name_two
                  : ''
              }
            />
          </div>
          <div className="col-md-6">
            <InputField
              type="text"
              placeholder="Enter emergency contact number 2"
              value={formik.values.emergency_contact_number_two}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              id="emergency_contact_number_two"
              name="emergency_contact_number_two"
              label="Emergency Contact Number Two"
              className={`form-control no-icon ${
                formik.touched.emergency_contact_number_two &&
                formik.errors.emergency_contact_number_two
                  ? 'is-invalid'
                  : ''
              }`}
              errorMsg={
                formik.touched.emergency_contact_number_two
                  ? formik.errors.emergency_contact_number_two
                  : ''
              }
            />
          </div>
        </div>
        <div className="row">
          <div className="col-md-6">
            <InputField
              type="text"
              placeholder="Enter emergency contact name 3"
              value={formik.values.emergency_contact_name_three}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              id="emergency_contact_name_three"
              name="emergency_contact_name_three"
              label="Emergency Contact Name"
              className={`form-control no-icon ${
                formik.touched.emergency_contact_name_three &&
                formik.errors.emergency_contact_name_three
                  ? 'is-invalid'
                  : ''
              }`}
              errorMsg={
                formik.touched.emergency_contact_name_three
                  ? formik.errors.emergency_contact_name_three
                  : ''
              }
            />
          </div>
          <div className="col-md-6">
            <InputField
              type="text"
              placeholder="Enter emergency contact number 3"
              value={formik.values.emergency_contact_number_three}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              id="emergency_contact_number_three"
              name="emergency_contact_number_three"
              label="Emergency Contact Number Three"
              className={`form-control no-icon ${
                formik.touched.emergency_contact_number_three &&
                formik.errors.emergency_contact_number_three
                  ? 'is-invalid'
                  : ''
              }`}
              errorMsg={
                formik.touched.emergency_contact_number_three
                  ? formik.errors.emergency_contact_number_three
                  : ''
              }
            />
          </div>
        </div>
      </>
    );
  };

  return (
    <>
      <CustomButton lable="Add Client" onClick={handleOpen} />

      <Modal show={showModal} onHide={handleClose} centered size="lg">
        <Modal.Header closeButton>
          <h3>Add Client</h3>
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
                  style={{
                    cursor: index < currentStep ? 'pointer' : 'default',
                  }}
                >
                  <div className="step-counter">{index + 1}</div>
                  <div className="step-name">{title}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="form-content">
            {currentStep === 0 && renderBasicInfoForm()}
            {currentStep === 1 && renderAddressForm()}
            {currentStep === 2 && renderClientPreferencesForm()}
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
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </button>
            )}
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default AddClientModal;

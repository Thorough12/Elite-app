/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { useFormik, FormikErrors } from 'formik';
import * as Yup from 'yup';
import { Modal } from 'react-bootstrap';
import InputField from './common/InputField';
import DobDatePicker from './common/DobDatePicker';
import CustomButton from './common/CustomButton';
import { get, patch } from '../utils/apiUtils';
import { getApiUrl, ENDPOINTS } from '../config/api';
import InputAutocomplete from './common/InputAutocomplete';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import './common/modal.css';
import toast from 'react-hot-toast';
import '../styles/google-places-fix.css'; // Import Google Places CSS fix

// Define interface for Client Values
export interface ClientValues {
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
  user_description: string;
  client_id?: string; // For editing
}

// Initial values for the form
const initialValues: ClientValues = {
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
  referal_source: Yup.string().required('Referral source is required'),
  payer_source: Yup.string().required('Payer source is required'),
  weekly_hours: Yup.string().required('Weekly hours is required'),
  ideal_schedule: Yup.string().required('Ideal schedule is required'),
  // is_smoking: Yup.string().required("Smoking preference is required"),
  no_family_members: Yup.string().optional(),
  first_time_agency: Yup.string().required(
    'First time using agency field is required'
  ),
  prior_agency_expe: Yup.string().when('first_time_agency', {
    is: (val: string) => val === 'no',
    then: schema => schema.optional(),
    otherwise: schema => schema.optional(),
  }),
  is_discharge: Yup.string().required('Discharge status is required'),
  discharge_reason: Yup.string().when('is_discharge', {
    is: (val: string) => val === 'yes',
    then: schema => schema.required('Discharge reason is required'),
    otherwise: schema => schema.optional(),
  }),
  discharge_note: Yup.string().optional(),
  user_description: Yup.string().optional(),
});

const emergencyContactSchema = Yup.object({
  emergency_contact_name: Yup.string().required(
    'Emergency contact name is required'
  ),
  emergency_contact_number: Yup.string().required(
    'Emergency contact number is required'
  ),
});

interface EditClientModalProps {
  show: boolean;
  onHide: () => void;
  data: any;
  mutate?: () => void;
}

function EditClientModal({ show, onHide, data, mutate }: EditClientModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clientData, setClientData] = useState<ClientValues>(initialValues);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch client data when modal opens
  useEffect(() => {
    if (show && data?.id) {
      fetchClientData(data.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, data]);

  // Fetch client data
  const fetchClientData = async (clientId: string) => {
    try {
      setIsLoading(true);
      const { data, isSuccess } = await get(
        getApiUrl(`${ENDPOINTS.AGENCY.CLIENTS.DETAILS}/${clientId}`)
      );

      if (isSuccess && data) {
        const clientDetails = data.data || {};

        // Map API response to form values
        const mappedData: ClientValues = {
          name: clientDetails.name || '',
          phone: clientDetails.phone || '',
          email: clientDetails.email || '',
          date_of_birth: clientDetails.date_of_birth || '',
          state: clientDetails.state || '',
          city: clientDetails.city || '',
          zipcode: clientDetails.zipcode || '',
          lat: clientDetails.lat || '',
          lon: clientDetails.lon || '',
          street_address: clientDetails.street_address || '',
          country: clientDetails.country || '',
          gender: clientDetails.gender || '',
          profile_picture_url: clientDetails.profile_picture_url || '',
          referal_source: clientDetails.referal_source || '',
          payer_source: clientDetails.payer_source || '',
          weekly_hours: clientDetails.weekly_hours || '',
          ideal_schedule: clientDetails.ideal_schedule || '',
          is_smoking: clientDetails.is_smoking || '',
          no_family_members: clientDetails.no_family_members || '',
          first_time_agency: clientDetails.first_time_agency || '',
          prior_agency_expe: clientDetails.prior_agency_expe || '',
          is_discharge: clientDetails.is_discharge || '',
          discharge_reason: clientDetails.discharge_reason || '',
          discharge_note: clientDetails.discharge_note || '',
          emergency_contact_name: clientDetails.emergency_contact_name || '',
          emergency_contact_number:
            clientDetails.emergency_contact_number || '',
          user_description: clientDetails.user_description || '',
          client_id: clientId,
        };

        setClientData(mappedData);
        formik.setValues(mappedData);
      } else {
        toast.error('Failed to load client data. Please try again.');
      }
    } catch (error) {
      console.error('Error fetching client data:', error);
      toast.error('An error occurred while loading client data.');
    } finally {
      setIsLoading(false);
    }
  };

  // Make sure Google Places autocomplete works in modals
  useEffect(() => {
    // This forces the Google Places dropdown to appear above the modal
    if (show) {
      // Set a small timeout to ensure DOM has updated
      const timer = setTimeout(() => {
        // Update any pac-container z-index
        const pacContainers = document.querySelectorAll('.pac-container');
        pacContainers.forEach(container => {
          (container as HTMLElement).style.zIndex = '9999';
        });
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [show, currentStep]);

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
        const errors: FormikErrors<ClientValues> = {};
        err.inner.forEach((e: any) => {
          errors[e.path as keyof ClientValues] = e.message;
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
  const handleSubmit = async (values: ClientValues) => {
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
          await schema.validate(values, { abortEarly: false });
        } catch (err: any) {
          // Format errors and throw
          const errors: FormikErrors<ClientValues> = {};
          err.inner.forEach((e: any) => {
            errors[e.path as keyof ClientValues] = e.message;
          });
          throw new Error(
            `Validation failed: ${Object.keys(errors).join(', ')}`
          );
        }
      }

      const clientId = data?.id || values.client_id;

      if (!clientId) {
        throw new Error('Client ID is missing');
      }

      // Normalize fields before submit (e.g., date format)
      const payload = {
        ...values,
        // Normalize date string without timezone shifts; keep as YYYY-MM-DD if provided
        date_of_birth: values.date_of_birth
          ? values.date_of_birth.split('T')[0]
          : values.date_of_birth,
        // Some APIs may expect dob; send both for compatibility
        dob: values.date_of_birth
          ? values.date_of_birth.split('T')[0]
          : values.date_of_birth,
      };

      // Submit updated values
      const { data: responseData, isSuccess } = await patch(
        getApiUrl(`${ENDPOINTS.AGENCY.CLIENTS.EDIT}/${clientId}`),
        payload
      );

      if (isSuccess && responseData) {
        toast.success('Client information updated successfully');
        onHide();
        if (mutate) mutate();
      } else {
        toast.error('Failed to update client. Please try again.');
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
    initialValues: clientData,
    enableReinitialize: true,
    onSubmit: handleSubmit,
    validationSchema:
      currentStep === 0
        ? basicInfoSchema
        : currentStep === 1
          ? addressInfoSchema
          : currentStep === 2
            ? clientPreferencesSchema
            : emergencyContactSchema,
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
          <div className="input-outer-wrap">
            <div className="form-group position-relative">
              <label htmlFor="gender">Gender</label>
              <select
                id="gender"
                name="gender"
                value={formik.values.gender}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`form-control ${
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
                <div className="error">{formik.errors.gender}</div>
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
            className={`google-places-autocomplete ${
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
          <div className="input-outer-wrap">
            <div className="form-group position-relative">
              <label htmlFor="referal_source">Referral Source</label>
              <select
                id="referal_source"
                name="referal_source"
                value={formik.values.referal_source}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`form-control ${
                  formik.touched.referal_source && formik.errors.referal_source
                    ? 'is-invalid'
                    : ''
                }`}
              >
                <option value="">Select Referral Source</option>
                <option value="family">Family</option>
                <option value="friend">Friend</option>
                <option value="social_media">Social Media</option>
                <option value="hospital">Hospital</option>
                <option value="doctor">Doctor</option>
                <option value="website">Website</option>
                <option value="other">Other</option>
              </select>
              {formik.touched.referal_source &&
                formik.errors.referal_source && (
                  <div className="error">{formik.errors.referal_source}</div>
                )}
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="form-group">
            <label htmlFor="payer_source" className="form-label">
              Payer Source
            </label>
            <select
              id="payer_source"
              name="payer_source"
              value={formik.values.payer_source}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`form-control ${
                formik.touched.payer_source && formik.errors.payer_source
                  ? 'is-invalid'
                  : ''
              }`}
            >
              <option value="">Select Payer Source</option>
              <option value="private_pay">Private Pay</option>
              <option value="insurance">Insurance</option>
              <option value="medicare">Medicare</option>
              <option value="medicaid">Medicaid</option>
              <option value="other">Other</option>
            </select>
            {formik.touched.payer_source && formik.errors.payer_source && (
              <div className="invalid-feedback">
                {formik.errors.payer_source as string}
              </div>
            )}
          </div>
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
            <label htmlFor="is_smoking" className="form-label">
              Is Smoking Allowed?
            </label>
            <select
              id="is_smoking"
              name="is_smoking"
              value={formik.values.is_smoking}
              onChange={e => {
                formik.handleChange(e);
              }}
              onBlur={formik.handleBlur}
              className={`form-control ${
                formik.touched.is_smoking && formik.errors.is_smoking
                  ? "is-invalid"
                  : ""
              }`}
            >
              <option value="">Select Option</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            {formik.touched.is_smoking && formik.errors.is_smoking && (
              <div className="invalid-feedback">
                {formik.errors.is_smoking as string}
              </div>
            )}
          </div>
        </div> */}
        <div className="col-md-6">
          <InputField
            type="number"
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
                ? 'is-invalid'
                : ''
            }`}
            errorMsg={
              formik.touched.no_family_members
                ? formik.errors.no_family_members
                : ''
            }
          />
        </div>
        <div className="col-md-6">
          <div className="form-group">
            <label htmlFor="first_time_agency" className="form-label">
              First Time Using Agency?
            </label>
            <select
              id="first_time_agency"
              name="first_time_agency"
              value={formik.values.first_time_agency}
              onChange={e => {
                const value = e.target.value;
                formik.handleChange(e);
                if (value === 'yes') {
                  formik.setFieldValue('prior_agency_expe', 'N/A');
                } else if (value === 'no') {
                  formik.setFieldValue('prior_agency_expe', '');
                }
              }}
              onBlur={formik.handleBlur}
              className={`form-control ${
                formik.touched.first_time_agency &&
                formik.errors.first_time_agency
                  ? 'is-invalid'
                  : ''
              }`}
            >
              <option value="">Select Option</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            {formik.touched.first_time_agency &&
              formik.errors.first_time_agency && (
                <div className="invalid-feedback">
                  {formik.errors.first_time_agency as string}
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
              className={`form-control no-icon ${
                formik.touched.prior_agency_expe &&
                formik.errors.prior_agency_expe
                  ? 'is-invalid'
                  : ''
              }`}
              errorMsg={
                formik.touched.prior_agency_expe
                  ? formik.errors.prior_agency_expe
                  : ''
              }
            />
          </div>
        )}
        <div className="col-md-6">
          <div className="form-group">
            <label htmlFor="is_discharge" className="form-label">
              Discharged from Previous Agency?
            </label>
            <select
              id="is_discharge"
              name="is_discharge"
              value={formik.values.is_discharge}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`form-control ${
                formik.touched.is_discharge && formik.errors.is_discharge
                  ? 'is-invalid'
                  : ''
              }`}
            >
              <option value="">Select Option</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            {formik.touched.is_discharge && formik.errors.is_discharge && (
              <div className="invalid-feedback">
                {formik.errors.is_discharge as string}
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
            <InputField
              type="textarea"
              placeholder="Enter discharge notes"
              value={formik.values.discharge_note}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              id="discharge_note"
              name="discharge_note"
              label="Discharge Notes"
              className="form-control no-icon"
            />
          </div>
        )}
        <div className="col-md-12">
          <InputField
            type="textarea"
            placeholder="Enter any additional notes about the client"
            value={formik.values.user_description}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            id="user_description"
            name="user_description"
            label="Additional Notes"
            className="form-control no-icon"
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
            value={formik.values.emergency_contact_name}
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
            type="tel"
            placeholder="Enter emergency contact number"
            value={formik.values.emergency_contact_number}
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

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Edit Client</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {isLoading ? (
          <div className="text-center p-4">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Loading client data...</p>
          </div>
        ) : (
          <>
            {/* Stepper */}
            <div className="stepper-container mb-4">
              <div className="stepper">
                {stepTitles.map((title, index) => (
                  <div
                    key={index}
                    className={`step ${index <= currentStep ? 'active' : ''}`}
                    onClick={() => {
                      if (index < currentStep) {
                        setCurrentStep(index);
                      }
                    }}
                  >
                    <div className="step-number">{index + 1}</div>
                    <div className="step-title">{title}</div>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={formik.handleSubmit}>
              {/* Form steps */}
              {currentStep === 0 && renderBasicInfoForm()}
              {currentStep === 1 && renderAddressForm()}
              {currentStep === 2 && renderClientPreferencesForm()}
              {currentStep === 3 && renderEmergencyContactForm()}

              {/* Navigation buttons */}
              <div className="form-navigation mt-4">
                {currentStep > 0 && (
                  <CustomButton
                    lable="Previous"
                    onClick={handlePrevious}
                    Icon={FaChevronLeft}
                    disabled={isSubmitting}
                    className="me-2"
                  />
                )}
                {currentStep < 3 ? (
                  <CustomButton
                    lable="Next"
                    onClick={handleNext}
                    Icon={FaChevronRight}
                    IconPlacement="right"
                    disabled={isSubmitting}
                  />
                ) : (
                  <CustomButton
                    lable="Update Client"
                    onClick={formik.submitForm}
                    disabled={isSubmitting}
                    isSubmitting={isSubmitting}
                    loadingText="Updating..."
                  />
                )}
              </div>
            </form>
          </>
        )}
      </Modal.Body>
    </Modal>
  );
}

export default EditClientModal;

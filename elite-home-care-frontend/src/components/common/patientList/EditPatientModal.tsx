/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { Modal } from 'react-bootstrap';
import InputField from '../../common/InputField';
import DobDatePicker from '../DobDatePicker';
import { useFormik, FormikErrors } from 'formik';
import * as Yup from 'yup';
import InputAutocomplete from '../../common/InputAutocomplete';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import '../../common/modal.css';
import '../../../styles/google-places-fix.css';
import toast from 'react-hot-toast';
import { patch, get } from '../../../utils/apiUtils';
import { getApiUrl, ENDPOINTS } from '../../../config/api';

interface EditPatientModalProps {
  show: boolean;
  onHide: () => void;
  data: any | null;
  mutate?: () => void;
}

// Form value interface
interface PatientValues {
  id?: string;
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

// Form step titles
const stepTitles = [
  'Basic Information',
  'Address Information',
  'Patient Preferences',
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

const patientPreferencesSchema = Yup.object({
  referal_source: Yup.string().optional(),
  payer_source: Yup.string().optional(),
  weekly_hours: Yup.string().optional(),
  ideal_schedule: Yup.string().optional(),
  // is_smoking: Yup.string().required('Smoking preference is required'),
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
  emergency_contact_name: Yup.string().optional(),
  emergency_contact_number: Yup.string().optional(),
  emergency_contact_name_two: Yup.string().optional(),
  emergency_contact_number_two: Yup.string().optional(),
  emergency_contact_name_three: Yup.string().optional(),
  emergency_contact_number_three: Yup.string().optional(),
});

const EditPatientModal: React.FC<EditPatientModalProps> = ({
  show,
  onHide,
  data,
  mutate,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [patientDetails, setPatientDetails] = useState<any>(null);

  console.log(data, 'Data passed to EditPatientModal');

  // Fetch patient details when modal opens
  useEffect(() => {
    if (show && (data?.id || data?.user_id)) {
      fetchPatientDetails(data?.id || data?.user_id);
    }
  }, [show, data]);

  // Function to fetch patient details from API
  const fetchPatientDetails = async (patientId: string) => {
    try {
      setIsLoading(true);
      const { data: responseData, isSuccess } = await get(
        getApiUrl(`${ENDPOINTS.AGENCY.CLIENTS.DETAILS}/${patientId}`)
      );

      if (isSuccess && responseData?.data) {
        console.log('Patient details fetched:', responseData.data);
        // Create a combined data structure that includes all patient information
        const combinedData = {
          ...responseData.data,
          combined: {
            ...(responseData.data.profile || {}),
            ...(responseData.data.user || {}),
            ...responseData.data,
          },
        };
        console.log(combinedData, 'Combined patient details');
        setPatientDetails(combinedData);
      } else {
        console.error('Failed to fetch patient details');
        toast.error('Failed to load patient details');
      }
    } catch (error) {
      console.error('Error fetching patient details:', error);
      toast.error('Error loading patient details');
    } finally {
      setIsLoading(false);
    }
  };
  // Map patient data to form values
  const mapDataToFormValues = (): PatientValues => {
    // Prioritize API-fetched details if available
    const sourceData = patientDetails || data;

    // Create a combined object that merges user and profile data if they exist
    const combined = {
      ...(sourceData?.profile || {}),
      ...(sourceData?.user || {}),
      // If the combined object already exists, use it directly
      ...(sourceData?.combined || sourceData),
    };

    console.log(combined, 'combined profile');

    // Extract address parts if available
    let street_address = '';
    let city = combined.city || '';
    let state = combined.state || '';
    let country = combined.country || '';
    let zipcode = combined.zipcode || '';
    const lat = combined.lat?.toString() || '';
    const lon = combined.lon?.toString() || '';

    // If specific address fields are missing and we have a full address string, parse it
    if ((!street_address || !city || !state || !country) && combined?.address) {
      // Use the full address as street_address if no better parsing is available
      street_address = combined.address;

      // Only try to parse the address if some components are still missing
      if (!city || !state || !country || !zipcode) {
        // Try to extract parts from the address string if it contains commas
        const addressParts = combined.address
          .split(',')
          .map((part: string) => part.trim());

        if (addressParts.length > 1) {
          // First part is typically the street address
          if (!street_address) {
            street_address = addressParts[0];
          }

          // Process remaining parts for city, state, zipcode, and country
          for (let i = 1; i < addressParts.length; i++) {
            const part = addressParts[i];

            // Check for city (usually second component if not already set)
            if (!city && i === 1) {
              city = part;
            }

            // Check for state with or without zipcode
            if (
              !state &&
              (part.includes('West Bengal') ||
                part.includes('Karnataka') ||
                part.includes('Maharashtra') ||
                part.includes('Tamil Nadu') ||
                part.includes('California') ||
                part.includes('New York') ||
                part.includes('Texas'))
            ) {
              // This part likely contains state and possibly zipcode
              const stateParts = part.split(' ');
              if (
                stateParts.length > 1 &&
                /^\d+$/.test(stateParts[stateParts.length - 1])
              ) {
                // Last part is numeric, likely zipcode
                if (!zipcode) {
                  zipcode = stateParts.pop() || '';
                }
                state = stateParts.join(' ');
              } else {
                state = part;
              }
            }
            // Check for standalone zipcode
            else if (!zipcode && /^\d+$/.test(part)) {
              zipcode = part;
            }
            // Check for country
            else if (
              !country &&
              (part.includes('India') ||
                part.includes('USA') ||
                part.includes('UK') ||
                part.includes('United States') ||
                part.includes('United Kingdom'))
            ) {
              country = part;
            }
          }
        }
      }
    }

    // If there's a residence_status, use it for the city if city is empty
    if (!city && combined?.residence_status) {
      city = combined.residence_status;
    }

    // Prepare the return object with data from the combined object
    return {
      id: combined?.id || combined?.user_id || '',
      name: combined?.name || combined?.full_name || '',
      phone:
        combined?.phone || combined?.contact || combined?.contact_number || '',
      email: combined?.email || '',
      date_of_birth: combined?.date_of_birth || '',
      state: state || combined?.state || '',
      city: city || combined?.city || '',
      zipcode: zipcode || combined?.zipcode || '',
      lat: lat || combined?.lat?.toString() || '',
      lon: lon || combined?.lon?.toString() || '',
      street_address: street_address || combined?.street_address || '',
      country: country || combined?.country || '',
      gender: combined?.gender || '',
      profile_picture_url:
        combined?.profile_picture_url || combined?.profile_picture || '',

      // Patient status fields
      referal_source:
        combined?.referal_source || combined?.referral_source || '',
      payer_source: combined?.payer_source || '',
      weekly_hours:
        combined?.weekly_hours || combined?.weekly_hour?.toString() || '',
      ideal_schedule: combined?.ideal_schedule || '',
      is_smoking: combined?.is_smoking ? combined.is_smoking.toLowerCase() : '',
      no_family_members:
        combined?.no_family_members ||
        combined?.no_family_member?.toString() ||
        '',
      first_time_agency:
        typeof combined?.first_time_agency === 'boolean'
          ? combined.first_time_agency
            ? 'yes'
            : 'no'
          : combined?.first_time_agency || '',
      prior_agency_expe: combined?.prior_agency_expe || '',
      is_discharge: combined?.is_discharge || '',
      discharge_reason: combined?.discharge_reason || '',
      discharge_note: combined?.discharge_note || '',

      // Use patient_status if available
      user_description:
        combined?.user_description || combined?.patient_status || '',

      // Emergency contact
      emergency_contact_name: combined?.emergency_contact_name || '',
      emergency_contact_number: combined?.emergency_contact_number || '',
      emergency_contact_name_two: combined?.emergency_contact_name_two || '',
      emergency_contact_number_two:
        combined?.emergency_contact_number_two || '',
      emergency_contact_name_three:
        combined?.emergency_contact_name_three || '',
      emergency_contact_number_three:
        combined?.emergency_contact_number_three || '',
    };
  };

  // Helper function to clean numeric fields for API submission
  const cleanDataForSubmission = (data: PatientValues) => {
    const cleaned = { ...data };

    // List of numeric fields that should be converted to numbers or null if empty
    const numericFields = [
      'weekly_hours',
      'no_family_members',
      'lat',
      'lon',
    ];

    // Process each numeric field
    numericFields.forEach(field => {
      const value = cleaned[field as keyof PatientValues];
      // If the field is empty string, set it to null
      if (value === '' || value === undefined) {
        cleaned[field as keyof PatientValues] = null as any;
      } else if (typeof value === 'string' && value.trim() !== '') {
        // Try to convert to number if it's a non-empty string
        const numValue = parseFloat(value);
        if (!isNaN(numValue)) {
          cleaned[field as keyof PatientValues] = numValue.toString() as any;
        } else {
          cleaned[field as keyof PatientValues] = null as any;
        }
      }
    });

    // Remove null values from the submission data
    const finalData = Object.fromEntries(
      Object.entries(cleaned).filter(([_, value]) => value !== null && value !== undefined)
    );

    return finalData;
  };

  // Handle form submission
  const handleSubmit = async (values: PatientValues) => {
    try {
      setIsSubmitting(true);

      // Validate all form schemas
      const schemas = [
        basicInfoSchema,
        addressInfoSchema,
        patientPreferencesSchema,
        emergencyContactSchema,
      ];

      // Validate all schemas to ensure complete data
      for (const schema of schemas) {
        try {
          await schema.validate(values, { abortEarly: false });
        } catch (err: any) {
          // Format errors and throw
          const errors: FormikErrors<PatientValues> = {};
          err.inner.forEach((e: any) => {
            errors[e.path as keyof PatientValues] = e.message;
          });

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
              await schemas[i].validate(values, { abortEarly: false });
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

      // Get the user ID from the data object
      const patientId = values.id || data?.id || data?.user_id;

      if (!patientId) {
        toast.error('Patient ID not found. Cannot update patient information.');
        setIsSubmitting(false);
        return;
      }

      // Prepare the data to submit - clean up empty optional fields
      const submitData = cleanDataForSubmission(values);
      // Remove ID from submission
      delete (submitData as any).id;

      // Call API to update patient
      const { isSuccess, error } = await patch(
        getApiUrl(`${ENDPOINTS.AGENCY.CLIENTS.EDIT}/${patientId}`),
        submitData
      );

      if (isSuccess) {
        toast.success('Patient updated successfully');
        // Reset the form state
        setPatientDetails(null);
        // Close the modal
        onHide();
        // Refresh the patient list if mutate function is provided
        if (mutate) mutate();
      } else {
        toast.error(error || 'Failed to update patient information');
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
    initialValues: mapDataToFormValues(),
    enableReinitialize: true,
    onSubmit: handleSubmit,
  });

  // Handle step navigation
  const handleNext = () => {
    const schema = [
      basicInfoSchema,
      addressInfoSchema,
      patientPreferencesSchema,
      emergencyContactSchema,
    ][currentStep];

    schema
      .validate(formik.values, { abortEarly: false })
      .then(() => {
        setCurrentStep(prev => Math.min(prev + 1, 3));
      })
      .catch(err => {
        // Set formik errors based on validation errors
        const errors: FormikErrors<PatientValues> = {};
        err.inner.forEach((e: any) => {
          errors[e.path as keyof PatientValues] = e.message;
        });
        formik.setErrors(errors);

        // Touch all fields with errors to display error messages
        const touchedFields: { [key: string]: boolean } = {};
        Object.keys(errors).forEach(field => {
          touchedFields[field] = true;
        });
        formik.setTouched({ ...formik.touched, ...touchedFields }, false);
      });
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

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
                  street_address: street_address, // Update street_address with formatted address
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

  // Patient Preferences Form (Step 3)
  const renderPatientPreferencesForm = () => {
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
              onChange={formik.handleChange}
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
              onChange={formik.handleChange}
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
            <label htmlFor="user_description">Patient Description</label>
            <textarea
              id="user_description"
              name="user_description"
              placeholder="Enter patient description"
              value={formik.values.user_description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="form-control"
              rows={3}
            />
          </div>
        </div>

        {/* Patient Status - Read only */}
        {(patientDetails?.combined?.patient_status || data?.patient_status) && (
          <div className="col-md-6">
            <InputField
              type="text"
              placeholder="Patient Status"
              value={
                patientDetails?.combined?.patient_status || data?.patient_status
              }
              id="patient_status"
              name="patient_status"
              label="Patient Status"
              className="form-control no-icon"
              readOnly={true}
            />
          </div>
        )}

        {/* Residence Status - Read only */}
        {(patientDetails?.combined?.residence_status ||
          data?.residence_status) && (
          <div className="col-md-6">
            <InputField
              type="text"
              placeholder="Residence Status"
              value={
                patientDetails?.combined?.residence_status ||
                data?.residence_status
              }
              id="residence_status"
              name="residence_status"
              label="Residence Status"
              className="form-control no-icon"
              readOnly={true}
            />
          </div>
        )}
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
              placeholder="Enter emergency contact name 1"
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
              placeholder="Enter emergency contact number 1"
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
              label="Emergency Contact Name 2"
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
              label="Emergency Contact Number 2"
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
              label="Emergency Contact Name 3"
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
              label="Emergency Contact Number 3"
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
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton>
        <h3>Edit Patient</h3>
      </Modal.Header>
      <Modal.Body>
        {isLoading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Loading patient details...</p>
          </div>
        ) : (
          <>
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
              {currentStep === 2 && renderPatientPreferencesForm()}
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
                  onClick={() => formik.handleSubmit()}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Updating...' : 'Update'}
                </button>
              )}
            </div>
          </>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default EditPatientModal;

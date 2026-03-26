/* eslint-disable @typescript-eslint/no-explicit-any */
import { Modal } from 'react-bootstrap';
import { useState, useEffect } from 'react';
import { AddUserValues } from '../../../services/userService';
import toast from 'react-hot-toast';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import {
  step1EditValidationSchema,
  step2ValidationSchema,
  step3ValidationSchema,
  step4ValidationSchema,
} from '../../../validations/user';
import { ENDPOINTS, getApiUrl } from '../../../config/api';
import InputField from '../InputField';
import DobDatePicker from '../DobDatePicker';
import InputAutocomplete from '../InputAutocomplete';
import '../../../styles/google-places-fix.css';
import '../../common/modal.css';
import { get, patch, post } from '../../../utils/apiUtils';
import { useFormik } from 'formik';

interface Iprops {
  showModal: boolean;
  handleClose: () => void;
  ImagePath: Record<string, string>;
  mutate: () => void;
  editData: Partial<AddUserValues> & { id: string };
}

// Form step titles
const stepTitles = [
  'Basic Information',
  'Personal Details',
  'Professional Info',
  'Emergency Contact',
];

export default function EnhancedEditModal(props: Iprops) {
  const [currentStep, setCurrentStep] = useState(0);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [initialValues, setInitialValues] = useState<Partial<AddUserValues>>(
    {}
  );
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch user details when modal opens
  useEffect(() => {
    const fetchUser = async () => {
      if (props.showModal && props.editData && props.editData.id) {
        setLoading(true);
        try {
          const res = await get(
            getApiUrl(ENDPOINTS.AGENCY.VIEW_USER) + `/${props.editData.id}`
          );

          if (res.isSuccess && res.data?.data) {
            const user = res?.data?.data?.user || {};
            const profile = res?.data?.data?.profile || {};
            // Merge user and profile fields for formik
            const merged = { ...user, ...profile };

            console.log(merged, 'Merged User Data');

            // Map API response fields to form field names
            const formattedData = {
              // Basic information
              name: merged.full_name || merged.name,
              email: merged.email,
              phone: merged.phone,
              social_security_no: merged.ssn,
              profile_picture_url: merged.profile_picture,

              // Role mapping
              role: merged.role || '',

              // Personal details
              date_of_birth: merged.date_of_birth,
              gender: merged.gender,
              street_address: merged.address,
              city: merged.city,
              state: merged.state,
              zipcode: merged.zipcode,
              country: merged.country,
              lat: merged.lat,
              lon: merged.lon,

              // Professional info
              rating: merged.rating,
              current_experience: merged.current_experience,
              total_experience: merged.total_experience,
              licence_type: merged.licence_type,
              licence_number: merged.licence_number,
              rate_per_hour: merged.rate_per_hour,
              hobbies: merged.hobbies,
              long_term_goal: merged.long_term_goal,

              // Emergency contact
              emergency_contact_name: merged.emergency_contact_name,
              emergency_contact_number: merged.emergency_contact_number,
              emergency_contact_name_two: merged.emergency_contact_name_two,
              emergency_contact_number_two: merged.emergency_contact_number_two,
              emergency_contact_name_three: merged.emergency_contact_name_three,
              emergency_contact_number_three:
                merged.emergency_contact_number_three,
            };

            // Normalize role
            let role = formattedData.role;
            if (role && typeof role === 'string') {
              const roleLower = role.toLowerCase();
              if (['caregiver', 'scheduler', 'nurse'].includes(roleLower)) {
                role = roleLower;
              }
            }

            setInitialValues({ ...formattedData, role: role ?? '' });
            setFilePreview(formattedData.profile_picture_url || null);
          }
        } catch {
          toast.error('Failed to fetch user details');
        } finally {
          setLoading(false);
        }
      }
    };
    if (props.showModal) {
      fetchUser();
    }
    // Reset on close
    if (!props.showModal) {
      setInitialValues({});
      setFilePreview(null);
      setCurrentStep(0);
    }
  }, [props.showModal, props.editData]);

  const formik = useFormik<Partial<AddUserValues>>({
    enableReinitialize: true,
    initialValues,
    onSubmit: async values => {
      if (props.editData && props.editData.id) {
        try {
          setIsSubmitting(true);
          const patchBody: Record<string, unknown> = {};
          Object.keys(values).forEach(key => {
            const v = (values as Partial<AddUserValues>)[
              key as keyof AddUserValues
            ];
            if (v !== undefined) patchBody[key] = v;
          });

          // Map form fields back to API expected fields
          const data = {
            ...patchBody,
            ssn: patchBody.social_security_no,
            full_name: patchBody.name,
            profile_picture: patchBody.profile_picture_url,
            address: patchBody.street_address,
          };

          // Use patch utility function from apiUtils instead of fetch
          const { isSuccess } = await patch(
            getApiUrl(`${ENDPOINTS.AGENCY.UPDATE_USER}/${props.editData.id}`),
            data
          );

          if (isSuccess) {
            // toast.success handled by apiUtils interceptor
            setCurrentStep(0);
            // Do not reset filePreview here; let it reset on modal close
            props.handleClose();
            props.mutate();
          } else {
            toast.error('Failed to update user');
          }
        } catch (e) {
          toast.error('Failed to update user' + e);
        } finally {
          setIsSubmitting(false);
        }
      }
    },
    validationSchema:
      currentStep === 0
        ? step1EditValidationSchema
        : currentStep === 1
          ? step2ValidationSchema
          : currentStep === 2
            ? step3ValidationSchema
            : step4ValidationSchema,
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.match('image.*')) {
        toast.error('Please select an image file (JPEG, PNG, etc.)');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File is too large. Maximum size is 5MB.');
        return;
      }
      const formData = new FormData();
      formData.append('file', file);
      try {
        const { isSuccess, data: responseData } = await post(
          getApiUrl(ENDPOINTS.FILE.UPLOAD),
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }
        );
        if (isSuccess && responseData?.data?.image_url) {
          const imageUrl = responseData.data.image_url;
          setFilePreview(imageUrl);
          formik.setFieldValue('profile_picture_url', imageUrl);
        } else {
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
      step1EditValidationSchema,
      step2ValidationSchema,
      step3ValidationSchema,
      step4ValidationSchema,
    ][currentStep];

    schema
      .validate(formik.values, { abortEarly: false })
      .then(() => {
        if (currentStep < 3) {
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
          toast.error(`Please complete all required fields before proceeding.`);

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

  // Wrap handleClose to also reset filePreview
  const handleCloseModal = () => {
    setFilePreview(null);
    props.handleClose();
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
              formik.setFieldValue('street_address', e.target.value);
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
              if (zipcode && !isNaN(Number(zipcode))) {
                formik.setFieldValue('zipcode', Number(zipcode));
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
            onChange={formik.handleChange}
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
            onChange={formik.handleChange}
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
    <Modal show={props.showModal} onHide={handleCloseModal} centered size="lg">
      <Modal.Header closeButton>
        <h3>Edit Member</h3>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <div
            style={{
              minHeight: 200,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span>Loading user details...</span>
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
                  {isSubmitting ? 'Updating...' : 'Update'}
                </button>
              )}
            </div>
          </>
        )}
      </Modal.Body>
    </Modal>
  );
}

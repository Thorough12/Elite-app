/* eslint-disable @typescript-eslint/no-explicit-any */
import { Modal } from 'react-bootstrap';
import { useState } from 'react';
import { FormikHelpers, useFormik } from 'formik';
import { AddMember, AddUserValues } from '../../../services/userService';
import toast from 'react-hot-toast';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import {
  step1ValidationSchema,
  step2ValidationSchema,
  step3ValidationSchema,
  step4ValidationSchema,
} from '../../../validations/user';
import { post } from '../../../utils/apiUtils';
import { ENDPOINTS, getApiUrl } from '../../../config/api';
import InputField from '../InputField';
import DobDatePicker from "../DobDatePicker";
import CustomButton from '../CustomButton';
import InputAutocomplete from '../InputAutocomplete';
import '../../../styles/google-places-fix.css';

interface Iprops {
  showModal: boolean;
  handleClose: () => void;
  ImagePath: Record<string, string>;
  mutate: () => void;
}

export default function AddModal(props: Iprops) {
  const [currentStep, setCurrentStep] = useState(1);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const totalSteps = 4;

  const getInitialValues = (): Partial<AddUserValues> => {
    return {};
  };

  const formik = useFormik<Partial<AddUserValues>>({
    enableReinitialize: true,
    initialValues: getInitialValues(),
    onSubmit: async (values, helpers) => {
      // Add new
      const result = await AddMember(
        values as AddUserValues,
        helpers as unknown as FormikHelpers<AddUserValues>
      );
      if (result) {
        setCurrentStep(1);
        setFilePreview(null);
        props.handleClose();
        props.mutate();
      }
    },
    validationSchema:
      currentStep === 1
        ? step1ValidationSchema
        : currentStep === 2
          ? step2ValidationSchema
          : currentStep === 3
            ? step3ValidationSchema
            : step4ValidationSchema,
  });

  // No need to sync filePreview with editData in AddModal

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

  const handleNext = () => {
    const currentValidationSchema =
      currentStep === 1
        ? step1ValidationSchema
        : currentStep === 2
          ? step2ValidationSchema
          : currentStep === 3
            ? step3ValidationSchema
            : step4ValidationSchema;

    currentValidationSchema
      .validate(formik.values, { abortEarly: false })
      .then(() => {
        if (currentStep < totalSteps) {
          setCurrentStep(prevStep => prevStep + 1);
        } else {
          formik.submitForm();
        }
      })
      .catch(err => {
        const errors: Record<string, string> = {};
        err.inner.forEach((error: { path: string; message: string }) => {
          errors[error.path] = error.message;
        });
        formik.setErrors(errors);
        Object.keys(errors).forEach((key, inx) => {
          if (inx === 0) toast.error(errors[key]);
        });
      });
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(prevStep => prevStep - 1);
    }
  };

  return (
    <Modal show={props.showModal} onHide={props.handleClose} centered size="lg">
      <Modal.Header closeButton>
        <h3>
          Add Member - Step {currentStep} of {totalSteps}
        </h3>
      </Modal.Header>
      <Modal.Body>
        <div className="modal-row modal-form-wrap">
          <form onSubmit={formik.handleSubmit}>
            {currentStep === 1 && (
              <div className="row">
                <div className="col-lg-12">
                  <div className="form-group position-relative">
                    <label>Upload Profile Picture</label>
                    <div className="ss-upload-wrapper">
                      <input
                        type="file"
                        onChange={handleFileChange}
                        accept="image/*"
                      />
                      {filePreview ? (
                        <img
                          src={filePreview}
                          alt="Profile Preview"
                          style={{ maxHeight: '100px' }}
                        />
                      ) : (
                        <>
                          <img
                            src={props.ImagePath.imageUpload2}
                            alt="Upload Icon"
                          />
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
                    className="form-control no-icon"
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
                      className="form-select"
                    >
                      <option value="">Select role</option>
                      <option value="caregiver">Caregiver</option>
                      <option value="scheduler">Scheduler</option>
                      <option value="nurse">Nurse</option>
                    </select>
                    {formik.touched.role && formik.errors.role && (
                      <div className="error-msg">{formik.errors.role}</div>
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
                    className="form-control no-icon"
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
                    className="form-control no-icon"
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
                    className="form-control no-icon"
                    errorMsg={
                      formik.touched.social_security_no &&
                      formik.errors.social_security_no
                        ? formik.errors.social_security_no
                        : undefined
                    }
                  />
                </div>
              </div>
            )}

            {currentStep === 2 && (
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
                      className="form-select"
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                    {formik.touched.gender && formik.errors.gender && (
                      <div className="error-msg">{formik.errors.gender}</div>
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
                      (formik.touched.street_address &&
                        formik.errors.street_address) ||
                      (formik.touched.city && formik.errors.city) ||
                      (formik.touched.state && formik.errors.state) ||
                      (formik.touched.country && formik.errors.country) ||
                      (formik.touched.zipcode &&
                        formik.errors.zipcode?.toString())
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
            )}

            {currentStep === 3 && (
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
                    className="form-control no-icon"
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
                    className="form-control no-icon"
                    errorMsg={
                      formik.touched.licence_number &&
                      formik.errors.licence_number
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
                    className="form-control no-icon"
                    errorMsg={
                      formik.touched.total_experience &&
                      formik.errors.total_experience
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
                    className="form-control no-icon"
                    errorMsg={
                      formik.touched.rate_per_hour &&
                      formik.errors.rate_per_hour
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
                    className="form-control no-icon"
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
                      className="form-control"
                      placeholder="Enter hobbies"
                      rows={3}
                      maxLength={200}
                    ></textarea>
                    {formik.touched.hobbies && formik.errors.hobbies && (
                      <div className="error-msg">{formik.errors.hobbies}</div>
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
                      className="form-control"
                      placeholder="Enter long term goals"
                      rows={3}
                      maxLength={200}
                    ></textarea>
                    {formik.touched.long_term_goal &&
                      formik.errors.long_term_goal && (
                        <div className="error-msg">
                          {formik.errors.long_term_goal}
                        </div>
                      )}
                  </div>
                </div>
              </div>
            )}

            {currentStep === 4 && (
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
                    className="form-control no-icon"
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
                    className="form-control no-icon"
                    errorMsg={
                      formik.touched.emergency_contact_number &&
                      formik.errors.emergency_contact_number
                        ? formik.errors.emergency_contact_number.toString()
                        : undefined
                    }
                  />
                </div>
              </div>
            )}

            <div className="button-group mt-4 d-flex justify-content-between">
              {currentStep > 1 && (
                <CustomButton
                  type="button"
                  lable="Previous"
                  className="button-secondary"
                  onClick={handlePrevious}
                  Icon={FaArrowLeft}
                  IconPlacement="left"
                />
              )}
              <div className={currentStep === 1 ? 'ms-auto' : ''}>
                <CustomButton
                  type="button"
                  lable={currentStep === totalSteps ? 'Submit' : 'Next'}
                  className="w-100"
                  onClick={handleNext}
                  isSubmitting={formik.isSubmitting}
                  Icon={currentStep === totalSteps ? undefined : FaArrowRight}
                />
              </div>
            </div>
          </form>
        </div>
      </Modal.Body>
    </Modal>
  );
}

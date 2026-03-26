import { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { MdOutlineModeEdit } from 'react-icons/md';
import { FaCamera } from 'react-icons/fa';
import InputField from './InputField';
import CustomButton from './CustomButton';
import InputAutocomplete from './InputAutocomplete';
import { useFormik } from 'formik';
import useAuthStore from '../../stores/useAuthStore';
import ImageUploader from './ImageUploader';
import { patch } from '../../utils/apiUtils';
import { ENDPOINTS, getApiUrl } from '../../config/api';

// CSS to fix the Google Autocomplete dropdown z-index issue
const fixAutocompleteZIndex = `
  .pac-container {
    z-index: 1100 !important;
  }
  
  .profile-picture-container {
    position: relative;
    width: 120px;
    height: 120px;
    margin: 0 auto 20px;
  }
  
  .profile-picture {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid #9667e0;
  }
  
  .picture-edit-button {
    position: absolute;
    bottom: 0;
    right: 0;
    width: 35px;
    height: 35px;
    border-radius: 50%;
    background: #9667e0;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    border: 2px solid white;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    transition: all 0.2s ease;
  }
  
  .picture-edit-button:hover {
    background: #743CD1;
  }
`;

interface ProfileFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  role: string;
  address: string;
  country: string;
  state: string;
  city: string;
  agency_name: string;
  postalCode: string;
  profile_picture_url: string;
  dob: string;
  lat: number;
  lon: number;
}

interface EditButtonProps {
  onProfileUpdate?: () => void;
}

function EditButton({ onProfileUpdate }: EditButtonProps) {
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showImageUploader, setShowImageUploader] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Get user data from the auth store
  const { user, updateUser } = useAuthStore();

  // Parse address components if available
  const parseAddressComponents = () => {
    const addressObj = user?.address || {};
    return {
      address: addressObj.street || '',
      country: addressObj.country || '',
      state: addressObj.state || '',
      city: addressObj.city || '',
      postalCode: addressObj.postalCode || '',
    };
  };

  const addressComponents = parseAddressComponents();

  const formik = useFormik<ProfileFormValues>({
    initialValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phoneNumber: user?.phoneNumber || '',
      role: user?.role || '',
      address: addressComponents.address,
      country: addressComponents.country,
      state: addressComponents.state,
      city: addressComponents.city,
      postalCode: addressComponents.postalCode,
      profile_picture_url: user?.profile_picture_url || '',
      agency_name: user?.agency_name || '',
      dob: user?.dob || '',
      lat: user?.address?.lat || 0,
      lon: user?.address?.lon || 0,
    },
    onSubmit: async values => {
      setIsSubmitting(true);
      try {
        // Create API request body
        const requestBody = {
          first_name: values.firstName,
          last_name: values.lastName,
          phone: values.phoneNumber,
          dob: values.dob ? values.dob : null,
          state: values.state,
          city: values.city,
          zipcode: values.postalCode ? (values.postalCode).toString() : '',
          lat: user?.address?.lat || 0,
          lon: user?.address?.lon || 0,
          street_address: values.address,
          profile_picture_url: user?.profile_picture_url || '',
          agency_name: values.agency_name || null,
        };

        // Make API call to update profile
        const response = await patch(
          getApiUrl(ENDPOINTS.USER.UPDATE_PROFILE),
          requestBody
        );

        if (response.isSuccess) {
          // Format the address data
          const addressData = {
            street: values.address,
            formattedAddress: values.address,
            country: values.country,
            state: values.state,
            city: values.city,
            postalCode: values.postalCode,
            lat: user?.address?.lat,
            lon: user?.address?.lon,
          };

          // Create updated user object
          const updatedUser = {
            ...user,
            firstName: values.firstName,
            lastName: values.lastName,
            email: values.email,
            phoneNumber: values.phoneNumber,
            role: values.role,
            address: addressData,
            profile_picture_url: user?.profile_picture_url || '',
            agency_name: values.agency_name || null,
          };

          // Update user in store
          await updateUser(updatedUser);

          // Call the onProfileUpdate callback if provided
          if (onProfileUpdate) {
            onProfileUpdate();
          }

          // Close the modal
          handleClose();
        } else {
          console.log('Error updating profile:', response.error);
        }
      } catch (error) {
        console.error('Error updating profile:', error);
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const handleOpen = () => setShowModal(true);
  const handleClose = () => setShowModal(false);

  const handleOpenImageUploader = () => setShowImageUploader(true);
  const handleCloseImageUploader = () => setShowImageUploader(false);

  // Handle image upload success
  const handleImageUploaded = async (imageUrl: string) => {
    try {
      // Create API request to update profile picture
      const requestBody = {
        first_name: user?.firstName || '',
        last_name: user?.lastName || '',
        phone: user?.phoneNumber || '',
        dob: user?.dob ? user?.dob : null,
        state: user?.address?.state || '',
        city: user?.address?.city || '',
        zipcode: user?.address?.postalCode
          ? parseInt(user?.address?.postalCode)
          : 0,
        lat: user?.address?.lat || 0,
        lon: user?.address?.lon || 0,
        street_address: user?.address?.street || '',
        profile_picture_url: imageUrl,
      };

      // Make API call to update profile with new image
      const response = await patch(
        getApiUrl(ENDPOINTS.USER.UPDATE_PROFILE),
        requestBody
      );

      if (response.isSuccess) {
        // Create updated user object with new profile picture URL
        const updatedUser = {
          ...user,
          profile_picture_url: imageUrl,
        };

        // Update user in store
        await updateUser(updatedUser);

        // Call the onProfileUpdate callback if provided
        if (onProfileUpdate) {
          onProfileUpdate();
        }
      } else {
        console.log('Error updating profile picture:', response.error);
      }

      setImgError(false);
    } catch (error) {
      console.error('Error updating profile picture:', error);
    }
  };

  // Handle image error
  const handleImageError = () => {
    setImgError(true);
  };

  // Handle place selection from Google Maps autocomplete
  const handlePlaceSelected = (place: google.maps.places.PlaceResult) => {
    // Extract address components
    const addressComponents = place.address_components || [];
    let country = '';
    let state = '';
    let city = '';
    let postalCode = '';

    addressComponents.forEach(component => {
      const types = component.types;
      if (types.includes('country')) {
        country = component.long_name;
      } else if (types.includes('administrative_area_level_1')) {
        state = component.long_name;
      } else if (
        types.includes('locality') ||
        types.includes('administrative_area_level_2')
      ) {
        city = component.long_name;
      } else if (types.includes('postal_code')) {
        postalCode = component.long_name;
      }
    });

    // Update form values with extracted data
    formik.setValues({
      ...formik.values,
      address: place.formatted_address || '',
      country,
      state,
      city,
      postalCode,
    });
  };

  const profilePicture = user?.profile_picture_url || '';

  return (
    <>
      <button className="edit_button" onClick={handleOpen}>
        <MdOutlineModeEdit />
      </button>

      {/* Edit Profile Modal */}
      <Modal show={showModal} onHide={handleClose} centered>
        <Modal.Header closeButton>
          <h3>Edit Profile</h3>
        </Modal.Header>
        <Modal.Body>
          <div className="modal-row modal-form-wrap">
            <form onSubmit={formik.handleSubmit}>
              <div className="profile-picture-container">
                <img
                  src={
                    imgError || !profilePicture
                      ? '/assets/images/default.png'
                      : profilePicture
                  }
                  alt="Profile"
                  className="profile-picture"
                  onError={handleImageError}
                />
                <div
                  className="picture-edit-button"
                  onClick={handleOpenImageUploader}
                >
                  <FaCamera />
                </div>
              </div>

              <div className="row">
                <div className="col-md-6">
                  <InputField
                    type="text"
                    placeholder="Enter first name"
                    value={formik.values.firstName}
                    id="firstName"
                    name="firstName"
                    label="First Name"
                    className="form-control no-icon"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                </div>
                <div className="col-md-6">
                  <InputField
                    type="text"
                    placeholder="Enter last name"
                    value={formik.values.lastName}
                    id="lastName"
                    name="lastName"
                    label="Last Name"
                    className="form-control no-icon"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                </div>
                <div className="col-md-6">
                  <InputField
                    type="email"
                    placeholder="Enter email address"
                    value={formik.values.email}
                    id="email"
                    name="email"
                    label="Email Address"
                    className="form-control no-icon"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                </div>
                <div className="col-md-6">
                  <InputField
                    type="tel"
                    placeholder="Enter phone number"
                    value={formik.values.phoneNumber}
                    id="phoneNumber"
                    name="phoneNumber"
                    label="Phone Number"
                    className="form-control no-icon"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                </div>
                {user?.role === 'Agency' && (
                  <div className="col-md-6">
                    <InputField
                      type="text"
                      placeholder="Enter agency name"
                      value={formik.values.agency_name}
                      id="agency_name"
                      name="agency_name"
                      label="Agency Name"
                      className="form-control no-icon"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                    />
                  </div>
                )}
                <div className="col-md-6">
                  <InputAutocomplete
                    placeholder="Enter address"
                    value={formik.values.address}
                    id="address"
                    name="address"
                    label="Address"
                    onChange={e =>
                      formik.setFieldValue('address', e.target.value)
                    }
                    onBlur={formik.handleBlur}
                    onPlaceSelected={handlePlaceSelected}
                    storePlaceData={true}
                  />
                </div>
              </div>
              <CustomButton
                lable="Save"
                className="w-100"
                type="submit"
                isSubmitting={isSubmitting}
              />
            </form>
          </div>
        </Modal.Body>
      </Modal>

      {/* Image Uploader Modal */}
      <ImageUploader
        show={showImageUploader}
        onHide={handleCloseImageUploader}
        onImageUploaded={handleImageUploaded}
      />

      <style>{fixAutocompleteZIndex}</style>
    </>
  );
}

export default EditButton;

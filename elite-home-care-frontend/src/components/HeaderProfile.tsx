import { Dropdown } from 'react-bootstrap';
import { useState } from 'react';
import useAuthStore from '../stores/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { LogoutUser } from '../services/authService';

export const getProfilePictureBasedOnGender = (gender: string) => {
  console.log(gender);
  if (
    gender === 'male' ||
    gender === 'Male' ||
    gender === 'MALE' ||
    gender === 'M'
  ) {
    return '/assets/images/default.png';
  } else if (
    gender === 'female' ||
    gender === 'Female' ||
    gender === 'FEMALE' ||
    gender === 'F'
  ) {
    return '/assets/images/default_image_female.png';
  } else {
    return '/assets/images/default.png';
  }
};

function HeaderProfile() {
  // Get user data from auth store
  const { user } = useAuthStore();
  const navigate = useNavigate();

  // State to track image loading errors
  const [imgError, setImgError] = useState(false);

  // Extract user information
  const profilePicture = user?.profile_picture_url || '';
  const firstName = user?.firstName || '';
  const lastName = user?.lastName || '';
  const role = user?.role || '';

  // Full name to display
  const fullName = `${firstName} ${lastName}`.trim() || 'User';

  // Handle image error
  const handleImageError = () => {
    setImgError(true);
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      // Call the logout API and clear auth state
      await LogoutUser();
      // Navigate to login page after successful logout
      navigate('/auth/login');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  return (
    <div className="user-dropdown-wrap">
      <Dropdown>
        <Dropdown.Toggle id="dropdown-basic" className="user-dropdown">
          <div className="hdr-user-dp">
            <img
              src={
                imgError || !profilePicture
                  ? getProfilePictureBasedOnGender(user?.gender || '')
                  : profilePicture
              }
              className="avatar"
              alt="User"
              onError={handleImageError}
              height={150}
              width={150}
            />
          </div>
          <div className="hdr-user-dtls">
            <h5>{fullName}</h5>
            <span>{role}</span>
          </div>
        </Dropdown.Toggle>

        <Dropdown.Menu>
          <Dropdown.Item
            onClick={() => navigate('/users/profile', { replace: true })}
          >
            Profile
          </Dropdown.Item>
          <Dropdown.Item onClick={handleLogout}>Logout</Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
    </div>
  );
}

export default HeaderProfile;

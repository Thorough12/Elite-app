import { useState } from 'react';
import Footer from '../../components/layouts/Footer';
import Header from '../../components/layouts/Header';
import Sidebar from '../../components/layouts/Sidebar';
import PersonalInformation from '../../components/PersonalInformation';
import ResidentialInformation from '../../components/ResidentialInformation';
import EditButton from '../../components/common/EditButton';
import useAuthStore from '../../stores/useAuthStore';
import { getProfilePictureBasedOnGender } from '../../components/HeaderProfile';

function Profile() {
  // Get user data from the auth store
  const { user, refreshUser } = useAuthStore();

  // Extract profile data from the user object
  const {
    firstName,
    lastName,
    email,
    phoneNumber,
    role,
    address,
    profile_picture_url,
    gender,
    agency_name,
  } = user || {};

  // State to track image loading errors
  const [imgError, setImgError] = useState(false);

  // Create full name for display in the header
  const fullName = `${firstName || ''} ${lastName || ''}`.trim() || 'User';

  // Handle image error
  const handleImageError = () => {
    setImgError(true);
  };

  // Handle profile update - refresh user data
  const handleProfileUpdate = async () => {
    try {
      await refreshUser();
    } catch (error) {
      console.error('Error refreshing user data:', error);
    }
  };

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-left">
              <div className="profile-card-wrapper">
                <div className="profile-card-banner"></div>
                <div className="profile-card-content">
                  <div className="edit-profile-head">
                    <div className="profile-photo-w">
                      <div className="profile-photo">
                        <img
                          src={
                            imgError || !profile_picture_url
                              ? getProfilePictureBasedOnGender(gender || '')
                              : profile_picture_url
                          }
                          alt="profile"
                          onError={handleImageError}
                          height={150}
                          width={150}
                        />
                      </div>
                      <h3>
                        {fullName} <span>{role || ''}</span>
                      </h3>
                    </div>
                    <EditButton onProfileUpdate={handleProfileUpdate} />
                  </div>
                  <div className="profile-details-w">
                    <PersonalInformation
                      firstName={firstName}
                      lastName={lastName}
                      email={email}
                      phoneNumber={phoneNumber}
                      role={role}
                      agency_name={agency_name}
                    />
                    <ResidentialInformation address={address} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default Profile;

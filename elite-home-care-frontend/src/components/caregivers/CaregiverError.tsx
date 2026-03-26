import { FaCircleUser } from "react-icons/fa6";

const CaregiverError = () => (
  <div className="common-tab-wrap">
    <div className="common-tab-header">
      <div className="common-tab-user">
        <FaCircleUser className="common-tab-user-icon" />
        <div className="common-tab-user-dtls">
          <h3>Error loading caregiver</h3>
          <p>Unable to fetch caregiver profile. Please try again later.</p>
        </div>
      </div>
    </div>
    <div className="common-tab-body">
      <div className="alert alert-danger" style={{ margin: 32 }}>
        <strong>Failed to load caregiver profile.</strong>
        <div>Please check your network connection or contact support.</div>
      </div>
    </div>
  </div>
);

export default CaregiverError;

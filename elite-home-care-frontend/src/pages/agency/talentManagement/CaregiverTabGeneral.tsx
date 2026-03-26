/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { TiStarFullOutline } from "react-icons/ti";

interface CaregiverTabGeneralProps {
  user: any;
  profile: any;
}

const CaregiverTabGeneral: React.FC<CaregiverTabGeneralProps> = ({
  user,
  profile,
}) => {
  return (
    <>
      <div className="dashboard-title has-button">
        <h2 className="h3">Official Information</h2>
      </div>
      <ul className="pr-info-wrap">
        <li>
          <div className="pr-info-card">
            <p>Working years with company</p>
            <h6>{profile.current_experience || 0} Years</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>years of relevant experience</p>
            <h6>{profile.total_experience || 0} Years</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>license type</p>
            <h6>{profile.licence_type || "-"}</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>license number</p>
            <h6>{profile.licence_number || "-"}</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>Employee ID</p>
            <h6>{user.employee_id || "-"}</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>date of birth</p>
            <h6>{profile.date_of_birth || "-"}</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>Rate per Hour</p>
            <h6>${profile.rate_per_hour || 0}</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>interest & hobbies</p>
            <h6>{profile.hobbies || "-"}</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>long-term goals</p>
            <h6>{profile.long_term_goal || "-"}</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>emergency contact name</p>
            <h6>{profile.emergency_contact_name || "-"}</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>emergency phone number</p>
            <h6>{profile.emergency_contact_number || "-"}</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>Ratings</p>
            <h6>
              <TiStarFullOutline /> {profile.rating || 0}
            </h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>Social Security No.</p>
            <h6>{user.ssn || "-"}</h6>
          </div>
        </li>
      </ul>
      <hr />
      <div className="dashboard-title has-button">
        <h2 className="h3">Residential Information</h2>
      </div>
      <ul className="pr-info-wrap">
        <li className="info-12">
          <div className="pr-info-card">
            <p>Address</p>
            <h6>{user?.address || "-"}</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>Country</p>
            <h6>{user?.country || "-"}</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>State</p>
            <h6>{user?.state || "-"}</h6>
          </div>
        </li>
        <li>
          <div className="pr-info-card">
            <p>City</p>
            <h6>{user?.city || "-"}</h6>
          </div>
        </li>
      </ul>
    </>
  );
};

export default CaregiverTabGeneral;

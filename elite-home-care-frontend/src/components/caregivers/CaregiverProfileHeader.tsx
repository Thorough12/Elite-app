/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { FaCircleUser } from "react-icons/fa6";

interface CaregiverProfileHeaderProps {
  user: any;
  profile: any;
}

const CaregiverProfileHeader: React.FC<CaregiverProfileHeaderProps> = ({
  user,
}) => (
  <div className="common-tab-header">
    <div className="common-tab-user">
      <FaCircleUser className="common-tab-user-icon" />
      <div className="common-tab-user-dtls">
        <h3>
          {user.full_name || "-"}{" "}
          <span className="usr-status u-active">
            {user.employee_status || "-"}
          </span>
        </h3>
        <p>{user.role || "Field Staff"}</p>
      </div>
    </div>
    <ul className="common-tab-contact">
      <li>
        <a href={`tel:${user.phone || ""}`}>{user.phone || "-"}</a>
      </li>
      <li>
        <a href={`mailto:${user.email || ""}`}>{user.email || "-"}</a>
      </li>
    </ul>
  </div>
);

export default CaregiverProfileHeader;

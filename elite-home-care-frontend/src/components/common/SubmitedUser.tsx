import React from "react";

type SubmitedUserProps = {
  name?: string;
  avatar?: string;
  role?: string;
};

const SubmitedUser: React.FC<SubmitedUserProps> = ({ name, avatar, role }) => {
  return (
    <div className="ss-sub-user-wrap">
      <div className="ss-sub-user-avatar">
        <img src={avatar} alt="profile pic" />
      </div>
      <div className="ss-sub-user-card">
        <h6>{name}</h6>
        <p>{role}</p>
      </div>
    </div>
  );
};

export default SubmitedUser;

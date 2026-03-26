/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { useNavigate } from "react-router-dom";

type DashboardNumberCardProps = {
  title?: string;
  count?: any;
  description?: string;
  imageSrc: string;
  path?: string;
};

const DashboardNumberCard: React.FC<DashboardNumberCardProps> = ({
  title = "Title",
  count = 0,
  description,
  imageSrc,
  path
}) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (path) {
      navigate(path);
    }
  };

  return (
    <div className="dashboard-card" onClick={handleClick}>
      <div className="icon-text">
        <div className="icon">
          <img src={imageSrc} alt={title} />
        </div>
        <div className="ic-text">
          <h4>{title}</h4>
        </div>
      </div>
      <h3>{count}</h3>
      {description && <p>{description}</p>}
    </div>
  );
};

export default DashboardNumberCard;
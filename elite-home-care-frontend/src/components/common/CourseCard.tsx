/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Link } from 'react-router-dom';

const CourseCard: React.FC<any> = ({
  title,
  description,
  imageSrc,
  id,
  caregivers,
}: any) => {
  return (
    <div className="course-card">
      <div className="ss-course-media">
        <img src={imageSrc} alt="" />
      </div>
      <div className="course-content">
        <div className="course-title">
          <h6>{title}</h6>
          <Link
            to={`/agency/elit-university/${id}`}
            className="button btn-small btn-border"
          >
            View
          </Link>
        </div>
        <p>{description}</p>
      </div>
      {caregivers && caregivers.length > 0 ? (
        <div className="course-footer">
          <p>Successfully completed</p>
          <div className="avatar-stack">
            {caregivers.slice(0, 5).map((c: string) => {
              return (
                <div className="avatar-stack_inner">
                  <img src={c} alt="user" />
                </div>
              );
            })}
            {caregivers.length > 10 ? (
              <span className="avatar-stack_inner is-count">+10</span>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default CourseCard;

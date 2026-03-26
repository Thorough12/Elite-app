import React from 'react';
import '../../styles/JobCardSkeleton.css';

const JobCardSkeleton: React.FC = () => {
  return (
    <div className="job-card job-card-skeleton">
      <div className="job-card-skeleton-top">
        <div className="job-card-skeleton-header">
          <div className="job-card-skeleton-element job-card-skeleton-dots"></div>
          <div className="job-card-skeleton-element job-card-skeleton-date"></div>
        </div>

        <div className="job-card-skeleton-element job-card-skeleton-title"></div>

        <div className="job-card-skeleton-element job-card-skeleton-description"></div>
        <div className="job-card-skeleton-element job-card-skeleton-description"></div>

        <div className="job-card-skeleton-badges">
          <div className="job-card-skeleton-element job-card-skeleton-badge"></div>
          <div className="job-card-skeleton-element job-card-skeleton-badge"></div>
        </div>
      </div>

      <div className="job-card-skeleton-bottom">
        <div className="job-card-skeleton-location">
          <div className="job-card-skeleton-element job-card-skeleton-location-icon"></div>
          <div className="job-card-skeleton-element job-card-skeleton-location-text"></div>
        </div>

        <div className="job-card-skeleton-footer">
          <div className="job-card-skeleton-element job-card-skeleton-posted"></div>
          <div className="job-card-skeleton-element job-card-skeleton-button"></div>
        </div>
      </div>
    </div>
  );
};

export default JobCardSkeleton;

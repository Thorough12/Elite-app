import React from 'react';
import { Badge } from 'react-bootstrap';
import { FaMapMarkerAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { JobItem } from '../../hooks/useJobs';
import ThreeDots from './ThreeDots';

interface JobCardProps {
  job: JobItem;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  type?: "viewer" | "editor"
}

const JobCard: React.FC<JobCardProps> = ({ job, onEdit, onDelete, type }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open':
        return 'success';
      case 'closed':
        return 'danger';
      case 'paused':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  console.log("job--------", job)

  return (
    <div className="job-card">
      <div className="job-top-holder">
        {type === "editor" &&
          <ThreeDots
            onEdit={() => onEdit?.(job.id)}
            onDelete={() => onDelete?.(job.id)}
          />
        }
        <Badge bg="light" text="dark" className="ss-date-tag">
          {formatDate(job?.posted_at)}
        </Badge>
        <h4>{job.title}</h4>
        <p>{job.job_description}</p>
        <Badge bg="light" text="dark" className="ss-jobtype-tag">
          {job?.employment_type}
        </Badge>
        {job?.status &&
          <Badge bg={getStatusVariant(job?.status)} className="ss-jobstatus-tag">
            {job?.status}
          </Badge>
        }
      </div>
      <div className="job-bottom-holder">
        <div className="job-location">
          <FaMapMarkerAlt />
          <p>
            {job?.city}, {job?.state}
          </p>
        </div>
        <div className="posted-info">
          <p>Posted by {job?.posted_by}</p>
          <Link
            className="button btn-small"
            to={type === "editor" ? `/agency/talent/job/${job.id}` : `/job-list/${job.id}?interest=${job?.is_interest}`}
          >
            View
          </Link>
        </div>
      </div>
    </div>
  );
};

export default JobCard;

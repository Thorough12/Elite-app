import { CiClock2 } from 'react-icons/ci';
import { FaMapMarkerAlt } from 'react-icons/fa';
import { TfiBriefcase } from 'react-icons/tfi';
import { useParams, useSearchParams } from 'react-router-dom';
import Footer from '../../../../../components/layouts/Footer';
import Header from '../../../../../components/layouts/Header';
import Sidebar from '../../../../../components/layouts/Sidebar';
import { useJobDetails } from '../../../../../hooks/useJobs';
import CustomButton from '../../../../../components/common/CustomButton';
import { getApiUrl } from '../../../../../config/api';
import { post } from '../../../../../utils/apiUtils';
import { useState } from 'react';

interface JobDetailsProps {
  mode?: "viewer" | "editor";
}

const JobDetails: React.FC<JobDetailsProps> = ({ mode = "editor" }) => {
  const { id } = useParams<{ id: string }>();
  const { job, isLoading, isError } = useJobDetails(id || '');
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const interest = searchParams.get("interest")

  if (isLoading) {
    return (
      <div className="wrapper">
        <Sidebar />
        <div className="main">
          <Header />
          <main className="content">
            <div className="container-fluid">
              <div
                className="d-flex justify-content-center align-items-center"
                style={{ height: '400px' }}
              >
                <div className="spinner-border" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            </div>
          </main>
          <Footer />
        </div>
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="wrapper">
        <Sidebar />
        <div className="main">
          <Header />
          <main className="content">
            <div className="container-fluid">
              <div className="alert alert-danger" role="alert">
                Failed to load job details. Please try again later.
              </div>
            </div>
          </main>
          <Footer />
        </div>
      </div>
    );
  }

  // Format date helper
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Calculate days ago helper
  const getDaysAgo = (dateString: string) => {
    const postDate = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - postDate.getTime();
    
    // If future date or invalid, return 0
    if (diffTime < 0) return 0;
    
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Format salary helper
  const formatSalary = () => {
    if (job.salary_min === 0 && job.salary_max === 0) {
      return 'Negotiable';
    }
    if (job.salary_min === job.salary_max) {
      return `$${job.salary_min} / ${job.salary_unit}`;
    }
    return `$${job.salary_min} - $${job.salary_max} / ${job.salary_unit}`;
  };

  // Format location helper
  const formatLocation = () => {
    const parts = [job.city, job.state, job.country].filter(Boolean);
    return parts.join(', ');
  };

  const handleClick = async () => {
    if (!id) return;
    setLoading(true)
    console.log("clicked")
    try {
      const apiUrl = getApiUrl(`/agency/job-apply`);
      await post(apiUrl, { "job_id": id });
      setSearchParams(prev => {
        const params = new URLSearchParams(prev);
        params.set("interest", "true");
        return params;
      });

    } catch (error: any) {
      console.error('Error updating eligibility:', error);
    } finally {
      setLoading(false);
    }
  }

  const isExpired = job?.application_deadline ? new Date(job?.application_deadline) < new Date() : false;

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="wellcomebanner-wrap ss-header-baner">
              <div className="text-end">
                <p>Application ends: {formatDate(job.application_deadline)}</p>
              </div>
              <h1>{job.title}</h1>
              <p>
                <FaMapMarkerAlt />
                {formatLocation()}
              </p>

              <ul className="job-type-btn">
                <li>
                  <span>
                    <TfiBriefcase /> {job.employment_type}
                  </span>
                </li>
                <li>
                  <span>
                    <CiClock2 /> 
                    {getDaysAgo(job.posted_at) === 0 
                      ? " Posted Today" 
                      : ` Posted ${getDaysAgo(job.posted_at)} day${getDaysAgo(job.posted_at) !== 1 ? 's' : ''} ago`
                    }
                  </span>
                </li>
              </ul>
            </div>
            <div className="ss-course-details-row">
              <div className="row">
                <div className="col-xl-9 col-lg-8">
                  <div className="ss-course-details-wrap">
                    <div className="ss-course-details-text">
                      <h4>Job Description</h4>
                      <p>{job.job_description}</p>

                      {job.benefits && (
                        <>
                          <h4>Benefits</h4>
                          <p>{job.benefits}</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="col-xl-3 col-lg-4">
                  <div className="ss-course-content-sidebar-wrap">
                    <div className="ss-course-content">
                      <div className="ss-course-header">
                        <h4>Job Information</h4>
                      </div>
                      <div className="ss-job-info">
                        <ul>
                          <li>
                            <p>
                              <strong>Date Posted</strong>
                            </p>
                            <p>{formatDate(job.posted_at)}</p>
                          </li>
                          <li>
                            <p>
                              <strong>Location</strong>
                            </p>
                            <p>{formatLocation()}</p>
                          </li>
                          <li>
                            <p>
                              <strong>Offered Salary</strong>
                            </p>
                            <p>{formatSalary()}</p>
                          </li>
                          <li>
                            <p>
                              <strong>Employment Type</strong>
                            </p>
                            <p>{job.employment_type}</p>
                          </li>
                          <li>
                            <p>
                              <strong>Status</strong>
                            </p>
                            <p>
                              <span
                                className={`badge ${job.status === 'Open'
                                  ? 'bg-success'
                                  : 'bg-secondary'
                                  }`}
                              >
                                {job.status}
                              </span>
                            </p>
                          </li>
                          <li>
                            <p>
                              <strong>Application Deadline</strong>
                            </p>
                            <p>{formatDate(job.application_deadline)}</p>
                          </li>
                          {job.contact_email && (
                            <li>
                              <p>
                                <strong>Contact Email</strong>
                              </p>
                              <p>
                                <a href={`mailto:${job.contact_email}`}>
                                  {job.contact_email}
                                </a>
                              </p>
                            </li>
                          )}
                          {job.contact_phone && (
                            <li>
                              <p>
                                <strong>Contact Phone</strong>
                              </p>
                              <p>
                                <a href={`tel:${job.contact_phone}`}>
                                  {job.contact_phone}
                                </a>
                              </p>
                            </li>
                          )}
                          <li>
                            <p>
                              <strong>Posted By</strong>
                            </p>
                            <p>{job.posted_by}</p>
                          </li>
                          {mode === "viewer" && (
                            <CustomButton
                              lable={
                                loading
                                  ? "Please wait..."
                                  : isExpired
                                    ? "Expired"
                                    : interest === "true"
                                      ? "Already Applied"
                                      : "Interested"
                              }
                              onClick={handleClick}
                              disabled={loading || interest === "true" || isExpired}
                            />
                          )}

                        </ul>
                      </div>
                    </div>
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
};

export default JobDetails;

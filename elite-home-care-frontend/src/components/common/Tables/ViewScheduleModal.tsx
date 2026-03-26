import React from 'react';
import { Modal } from 'react-bootstrap';
import '../../../styles/ViewScheduleModal.css';

interface ScheduleDay {
  date?: string;
  day?: string;
  start_time: string;
  end_time: string;
}

interface ViewScheduleModalProps {
  show: boolean;
  onHide: () => void;
  schedule: {
    id?: string;
    caregiver_name?: string;
    caregiver_photo?: string;
    caregiver_phone?: string;
    caregiver_rate_per_hour?: number;
    caregiver_description?: string | null;
    client_name?: string;
    member_name?: string; // Supporting both naming conventions
    client_photo?: string | null;
    client_phone?: string;
    client_description?: string | null;
    residence_status?: string;
    start_date?: string;
    end_date?: string;
    service_type?: string;
    schedule_days?: ScheduleDay[] | Record<string, ScheduleDay>;
    schedule_days_total?: number;
    // Address can be either a nested object or flat properties
    address?:
      | string
      | {
          street_address?: string;
          city?: string;
          state?: string;
          zipcode?: string;
          country?: string;
        };
    street_address?: string;
    city?: string;
    state?: string;
    zipcode?: string;
    country?: string;
    lat?: number;
    lon?: number;
    special_note?: string;
    status?: string;
    created_at?: string;
    updated_at?: string;
    page?: number | null;
    page_size?: number | null;
    [key: string]: unknown;
  };
}

const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A';

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const formatTime = (time?: string) => {
  if (!time) return '';

  try {
    // Handle 24-hour format (HH:MM)
    if (time.includes(':')) {
      const [hours, minutes] = time.split(':');
      const hour = parseInt(hours, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 || 12;
      return `${hour12}:${minutes} ${ampm}`;
    }

    // Try to handle numeric format (e.g., "0900")
    if (/^\d{3,4}$/.test(time)) {
      let hours = parseInt(time.substring(0, time.length - 2), 10);
      const minutes = time.substring(time.length - 2);
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      return `${hours}:${minutes} ${ampm}`;
    }

    return time;
  } catch {
    return time;
  }
};

const getStatusClass = (status: string) => {
  switch (status) {
    case 'Accept':
      return 'completd';
    case 'Finished':
      return 'completd';
    case 'Reschedule':
      return 'on_going';
    case 'Ongoing':
      return 'on_going';
    case 'In Progress':
      return 'on_going';
    case 'On Going':
      return 'on_going';
    case 'OpenShift':
      return 'on_going';
    case 'Cancel':
      return 'cancel';
    case 'Paid':
      return 'completd';
    case 'Pending':
      return 'cancel';
    case 'Emergency':
      return 'emergency';
    case 'Available':
      return 'available';
    case 'Certified':
      return 'certified';
    case 'Completed':
      return 'completd';
    case 'Not Started':
      return 'on_going';
    default:
      return '';
  }
};

// This is used only for record-based schedule days if needed
// const dayOrder = [
//   "monday",
//   "tuesday",
//   "wednesday",
//   "thursday",
//   "friday",
//   "saturday",
//   "sunday",
// ];

const ViewScheduleModal: React.FC<ViewScheduleModalProps> = ({
  show,
  onHide,
  schedule,
}) => {
  const defaultAvatar = '/assets/images/user_.png';

  // Handle all possible address field combinations
  const getAddressDetails = () => {
    // Extract all possible address fields from the schedule object
    let addressParts = {
      street_address: '',
      city: '',
      state: '',
      zipcode: '',
      country: '',
      fullAddress: '',
    };

    // Case 1: address is an object with nested fields
    if (typeof schedule.address === 'object' && schedule.address) {
      addressParts = {
        ...addressParts,
        street_address: schedule.address.street_address || '',
        city: schedule.address.city || '',
        state: schedule.address.state || '',
        zipcode: schedule.address.zipcode || '',
        country: schedule.address.country || '',
      };
    }
    // Case 2: address is a string
    else if (typeof schedule.address === 'string' && schedule.address) {
      addressParts.fullAddress = schedule.address;
    }

    // Case 3: Flat address fields are available directly on the schedule object
    // Merge with any existing values, prioritizing direct fields
    addressParts = {
      ...addressParts,
      street_address: schedule.street_address || addressParts.street_address,
      city: schedule.city || addressParts.city,
      state: schedule.state || addressParts.state,
      zipcode: schedule.zipcode || addressParts.zipcode,
      country: schedule.country || addressParts.country,
    };

    return addressParts;
  };

  const addressDetails = getAddressDetails();
  const hasDetailedAddress =
    addressDetails.street_address ||
    addressDetails.city ||
    addressDetails.state ||
    addressDetails.zipcode ||
    addressDetails.country;

  // If we have a pre-formatted full address string, use it
  // Otherwise, construct from component parts
  let fullAddress = addressDetails.fullAddress;
  if (!fullAddress && hasDetailedAddress) {
    fullAddress = [
      addressDetails.street_address,
      addressDetails.city,
      addressDetails.state,
      addressDetails.zipcode,
      addressDetails.country,
    ]
      .filter(Boolean)
      .join(', ');
  }

  if (!fullAddress) {
    fullAddress = 'No address provided';
  }

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      size="lg"
      className="view-schedule-modal"
    >
      <Modal.Header closeButton>
        <h3>Schedule Details</h3>
      </Modal.Header>
      <Modal.Body>
        <div className="schedule-details">
          <div className="row mb-4">
            <div className="col-md-6">
              <div className="caregiver-info d-flex align-items-center mb-3">
                <img
                  src={schedule.caregiver_photo || defaultAvatar}
                  alt="Caregiver"
                  className="caregiver-avatar me-3"
                  onError={e => {
                    const target = e.target as HTMLImageElement;
                    if (target.src !== window.location.origin + defaultAvatar) {
                      target.src = defaultAvatar;
                    }
                  }}
                />
                <div>
                  <h5 className="mb-0">{schedule.caregiver_name}</h5>
                  <p className="text-muted mb-0">Caregiver</p>
                  {schedule.caregiver_phone && (
                    <p className="text-muted mb-0">
                      {schedule.caregiver_phone}
                    </p>
                  )}
                </div>
              </div>
              {
                <div className="mb-2">
                  <span className="text-muted">Rate: </span>
                  <span>${schedule.caregiver_rate_per_hour}/hour</span>
                </div>
              }
              {schedule.caregiver_description && (
                <div className="mb-2">
                  <span className="text-muted">Bio: </span>
                  <span>{schedule.caregiver_description}</span>
                </div>
              )}
            </div>
            <div className="col-md-6">
              <div className="patient-info mb-3">
                <h5 className="mb-0">
                  {schedule.member_name || schedule.client_name}
                </h5>
                <p className="text-muted mb-0">Patient/Member</p>
                {schedule.client_phone && (
                  <p className="text-muted mb-0">{schedule.client_phone}</p>
                )}
              </div>
              {schedule.residence_status && (
                <div className="mb-2">
                  <span className="text-muted">Residence Status: </span>
                  <span>{schedule.residence_status}</span>
                </div>
              )}
              {schedule.client_description && (
                <div className="mb-2">
                  <span className="text-muted">Notes: </span>
                  <span>{schedule.client_description}</span>
                </div>
              )}
            </div>
          </div>

          <div className="schedule-overview mb-4">
            <div className="info-banner">
              <p className="mb-0">
                <strong>Schedule ID:</strong> {schedule.id || 'N/A'}
              </p>
              <p className="mb-0">
                <strong>Created:</strong>{' '}
                {schedule.created_at
                  ? formatDate(schedule.created_at as string)
                  : 'N/A'}
              </p>
              <p className="mb-0">
                <strong>Last Updated:</strong>{' '}
                {schedule.updated_at
                  ? formatDate(schedule.updated_at as string)
                  : 'N/A'}
              </p>
            </div>
          </div>

          <div className="row mb-4">
            <div className="col-md-4">
              <div className="info-card mb-3">
                <h6 className="text-muted">Service Type</h6>
                <p className="mb-0">{schedule.service_type || 'Home Care'}</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="info-card mb-3">
                <h6 className="text-muted">Start Date</h6>
                <p className="mb-0">{formatDate(schedule.start_date)}</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="info-card mb-3">
                <h6 className="text-muted">End Date</h6>
                <p className="mb-0">{formatDate(schedule.end_date)}</p>
              </div>
            </div>
          </div>

          <div className="schedule-status mb-4">
            <h6 className="text-muted">Status</h6>
            <span
              className={`status-badge ${getStatusClass(
                schedule.status || ''
              )}`}
            >
              {schedule.status || 'Active'}
            </span>
          </div>

          <div className="schedule-days mb-4">
            <h5 className="mb-3">Schedule Days</h5>
            {schedule.schedule_days ? (
              <div className="row">
                {Array.isArray(schedule.schedule_days)
                  ? // Handle array-based schedule days
                    (() => {
                      // Group by day of the week for better organization
                      const groupedByDay: Record<string, ScheduleDay[]> = {};
                      schedule.schedule_days.forEach((day: ScheduleDay) => {
                        const dayName =
                          day.day ||
                          (day.date
                            ? new Date(day.date).toLocaleDateString('en-US', {
                                weekday: 'long',
                              })
                            : 'Unknown');
                        if (!groupedByDay[dayName]) {
                          groupedByDay[dayName] = [];
                        }
                        groupedByDay[dayName].push(day);
                      });

                      return Object.entries(groupedByDay).map(([day, days]) => (
                        <div className="col-md-6 mb-3" key={day}>
                          <div className="day-card">
                            <h6 className="day-name">{day}</h6>
                            {days.map((scheduleDay, idx) => (
                              <div key={idx} className="mb-2">
                                {scheduleDay.date && (
                                  <div className="date-slot mb-1">
                                    <small className="text-muted">
                                      {formatDate(scheduleDay.date)}
                                    </small>
                                  </div>
                                )}
                                <div className="time-slot">
                                  <span>
                                    {formatTime(scheduleDay.start_time)}
                                  </span>
                                  <span className="mx-2">to</span>
                                  <span>
                                    {formatTime(scheduleDay.end_time)}
                                  </span>
                                </div>
                                {idx < days.length - 1 && (
                                  <hr className="my-2" />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ));
                    })()
                  : // Handle record-based schedule days
                    Object.keys(schedule.schedule_days).map(day => {
                      const scheduleDay = (
                        schedule.schedule_days as Record<string, ScheduleDay>
                      )[day];
                      return (
                        <div className="col-md-6 mb-3" key={day}>
                          <div className="day-card">
                            <h6 className="day-name">
                              {day.charAt(0).toUpperCase() + day.slice(1)}
                            </h6>
                            <div className="time-slot">
                              <span>{formatTime(scheduleDay.start_time)}</span>
                              <span className="mx-2">to</span>
                              <span>{formatTime(scheduleDay.end_time)}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
              </div>
            ) : (
              <p>No scheduled days available</p>
            )}
          </div>

          <div className="address-info mb-4">
            <h5 className="mb-3">Service Address</h5>
            <div className="location-card">
              <p className="mb-1">{fullAddress}</p>
              {hasDetailedAddress && (
                <div className="address-details">
                  {addressDetails.street_address && (
                    <p className="mb-0">
                      <small>
                        <strong>Street:</strong> {addressDetails.street_address}
                      </small>
                    </p>
                  )}
                  {addressDetails.city && (
                    <p className="mb-0">
                      <small>
                        <strong>City:</strong> {addressDetails.city}
                      </small>
                    </p>
                  )}
                  {addressDetails.state && (
                    <p className="mb-0">
                      <small>
                        <strong>State:</strong> {addressDetails.state}
                      </small>
                    </p>
                  )}
                  {addressDetails.zipcode && (
                    <p className="mb-0">
                      <small>
                        <strong>Zip:</strong> {addressDetails.zipcode}
                      </small>
                    </p>
                  )}
                  {addressDetails.country && (
                    <p className="mb-0">
                      <small>
                        <strong>Country:</strong> {addressDetails.country}
                      </small>
                    </p>
                  )}
                </div>
              )}
              {(schedule.lat || schedule.lon) && (
                <p className="text-muted mb-0 mt-2">
                  <small>
                    <strong>GPS:</strong> {schedule.lat}, {schedule.lon}
                  </small>
                </p>
              )}
            </div>
          </div>

          {schedule.special_note && (
            <div className="special-notes mb-4">
              <h5 className="mb-3">Special Notes</h5>
              <div className="note-card">
                <p>{schedule.special_note}</p>
              </div>
            </div>
          )}
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default ViewScheduleModal;

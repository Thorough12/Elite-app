import { useFormik } from 'formik';
import { useEffect, useState, useMemo } from 'react';
import { Modal } from 'react-bootstrap';
import toast from 'react-hot-toast';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import * as Yup from 'yup';
import { getValidDaysOfWeek } from '../utils/dateUtils';
import {
  convertLocalToUTC,
  adjustDate,
  getTimezoneInfo,
} from '../utils/timezoneUtils';
import '../styles/ScheduleDays.css';
import '../styles/google-places-fix.css'; // Import Google Places fix
import '../styles/stepForm.scss'; // Import step form styles
import AddressAutocomplete from './AddressAutocomplete';
import CustomButton from './common/CustomButton';
import DateInputField from './common/DateInputField'; // Import the new DateInputField component
import InputDropdown from './common/InputDropdown';
import InputField from './common/InputField';
import './common/modal.css'; // Import modal styles

// Define step titles
const stepTitles = [
  'Caregiver & Patient',
  'Service Period',
  'Schedule Days',
  'Location & Notes',
];

interface ScheduleDays {
  [key: string]: { start_time: string; end_time: string; enabled: boolean };
}

interface Address {
  street?: string;
  country?: string;
  state?: string;
  city?: string;
  postalCode?: string;
  lat?: number;
  lon?: number;
}

// Interface used for form state
interface ScheduleFormData {
  caregiver: string;
  member: string;
  service_type: string;
  start_date: string;
  end_date: string;
  schedule_days: ScheduleDays;
  address: Address;
  lat: number;
  lon: number;
  special_note: string;
  status: string;
}

// Interface used for API submission
interface ScheduleSubmitData {
  caregiver: string;
  member: string;
  service_type: string;
  start_date: string;
  end_date: string | null;
  schedule_days: {
    [key: string]: { start_time: string; end_time: string };
  };
  street_address: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
  lat: number;
  lon: number;
  special_note: string;
  // Timezone information for backend storage
  user_timezone: string; // e.g., 'IST'
  timezone_offset_minutes: number; // e.g., -330 for IST (UTC+5:30)
  timezone_offset_string: string; // e.g., 'UTC+5:30'
}

export default function AddSchedule({
  showModal,
  handleClose,
  assignOptions = [],
  onSubmit,
  memberOptions = [],
}: {
  showModal: boolean;
  handleClose: () => void;
  assignOptions: { id: string | number; name: string }[];
  memberOptions?: { id: string | number; name: string }[];
  onSubmit?: (data: ScheduleSubmitData) => void;
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const initialScheduleDays = {
    monday: { start_time: '', end_time: '', enabled: true },
    tuesday: { start_time: '', end_time: '', enabled: false },
    wednesday: { start_time: '', end_time: '', enabled: false },
    thursday: { start_time: '', end_time: '', enabled: false },
    friday: { start_time: '', end_time: '', enabled: false },
    saturday: { start_time: '', end_time: '', enabled: false },
    sunday: { start_time: '', end_time: '', enabled: false },
  };

  const initialValues: ScheduleFormData = {
    caregiver: '',
    member: '',
    service_type: '',
    start_date: '',
    end_date: '',
    schedule_days: initialScheduleDays,
    address: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: '',
    },
    lat: 0,
    lon: 0,
    special_note: '',
    status: '',
  };

  // Status options
  const statusOptions = [
    { id: '', name: 'Select Status' },
    { id: 'OpenShift', name: 'OpenShift' },
    { id: 'Emergency', name: 'Emergency' },
  ];

  // Step-specific validation schemas
  const step1ValidationSchema = Yup.object().shape({
    caregiver: Yup.string().optional(),
    member: Yup.string().required('Member/Patient is required'),
    service_type: Yup.string().required('Service Type is required'),
  });

  const step2ValidationSchema = Yup.object().shape({
    start_date: Yup.string().required('Start Date is required'),
    end_date: Yup.string()
      .optional()
      .test(
        'end_date_after_start',
        'End date cannot be before start date',
        function (value) {
          const { start_date } = this.parent;
          return !value || !start_date || value >= start_date;
        }
      ),
  });

  const step3ValidationSchema = Yup.object().shape({
    schedule_days: Yup.object().test(
      'at-least-one-enabled',
      'Please select at least one day to schedule care services.',
      days => Object.values((days as ScheduleDays) || {}).some(d => d.enabled)
    ),
  });

  const step4ValidationSchema = Yup.object().shape({
    address: Yup.object().shape({
      street: Yup.string().required('Address is required'),
      city: Yup.string().required('City is required'),
      state: Yup.string().required('State is required'),
      postalCode: Yup.string().required('Postal code is required'),
      country: Yup.string().required('Country is required'),
    }),
    special_note: Yup.string(),
  });

  const formik = useFormik<ScheduleFormData>({
    initialValues,
    validationSchema:
      currentStep === 0
        ? step1ValidationSchema
        : currentStep === 1
          ? step2ValidationSchema
          : currentStep === 2
            ? step3ValidationSchema
            : step4ValidationSchema,
    onSubmit: values => {
      if (!validateTimes()) return;
      console.log('submiting');
      console.log('Submitting form with values:', values);
      
      // Get timezone info for logging
      const tzInfo = getTimezoneInfo();
      console.log('User Timezone:', tzInfo.name, tzInfo.offset);
      
      setIsSubmitting(true);
      
      // Convert all times from local timezone to UTC
      const convertedScheduleDays: {
        [key: string]: { start_time: string; end_time: string };
      } = {};
      
      // Track date adjustments from time conversions
      let startDateAdjustment = 0;
      let endDateAdjustment = 0;
      
      Object.entries(values.schedule_days).forEach(([day, value]) => {
        if (value.enabled) {
          const { start_time, end_time } = value;
          
          // Convert start time to UTC
          const startConversion = convertLocalToUTC(start_time, values.start_date);
          console.log(
            `${day} start_time conversion:`,
            `${start_time} (local) -> ${startConversion.utcTime} (UTC)`,
            startConversion.dayShift ? `(day shifted by ${startConversion.dateAdjustment})` : ''
          );
          
          // Convert end time to UTC
          const endConversion = convertLocalToUTC(end_time, values.start_date);
          console.log(
            `${day} end_time conversion:`,
            `${end_time} (local) -> ${endConversion.utcTime} (UTC)`,
            endConversion.dayShift ? `(day shifted by ${endConversion.dateAdjustment})` : ''
          );
          
          convertedScheduleDays[day] = {
            start_time: startConversion.utcTime,
            end_time: endConversion.utcTime,
          };
          
          // Track the maximum date adjustment from start times
          if (Math.abs(startConversion.dateAdjustment) > Math.abs(startDateAdjustment)) {
            startDateAdjustment = startConversion.dateAdjustment;
          }
        }
      });
      
      // Adjust dates if time conversions caused day shifts
      let adjustedStartDate = values.start_date;
      let adjustedEndDate = values.end_date;
      
      if (startDateAdjustment !== 0) {
        adjustedStartDate = adjustDate(values.start_date, startDateAdjustment);
        console.log(
          'Start date adjusted:',
          `${values.start_date} -> ${adjustedStartDate}`
        );
      }
      
      if (values.end_date && endDateAdjustment !== 0) {
        adjustedEndDate = adjustDate(values.end_date, endDateAdjustment);
        console.log(
          'End date adjusted:',
          `${values.end_date} -> ${adjustedEndDate}`
        );
      }
      
      const submissionData: ScheduleSubmitData & { status: string } = {
        caregiver: values.caregiver,
        member: values.member,
        service_type: values.service_type,
        start_date: adjustedStartDate,
        end_date: adjustedEndDate?.trim() ? adjustedEndDate : null,
        schedule_days: convertedScheduleDays,
        street_address: values.address.street || '',
        city: values.address.city || '',
        state: values.address.state || '',
        zipcode: values.address.postalCode || '',
        country: values.address.country || '',
        lat: values.lat,
        lon: values.lon,
        special_note: values.special_note,
        status: values.status || '',
        // Timezone information for backend storage
        user_timezone: tzInfo.name,
        timezone_offset_minutes: -1 * getTimezoneInfo().offset_minutes,
        timezone_offset_string: tzInfo.offset,
      };
      
      console.log('Submitting to backend (UTC times with timezone info):', submissionData);
      
      if (onSubmit) {
        onSubmit(submissionData);
      }

      // Reset form and state completely using the handleModalClose function
      setIsSubmitting(false);
      handleModalClose(); // This will reset the form, set step to 0, and close modal
    },
    validateOnChange: true,
    validateOnBlur: true,
  });

  // Calculate valid days based on date range
  const validDays = useMemo(() => 
    getValidDaysOfWeek(formik.values.start_date, formik.values.end_date),
    [formik.values.start_date, formik.values.end_date]
  );

  // Effect to clean up selected days that become invalid
  useEffect(() => {
    if (validDays) {
      Object.keys(formik.values.schedule_days).forEach(day => {
        if (formik.values.schedule_days[day].enabled && !validDays.has(day)) {
          // Disable invalid day
          formik.setFieldValue(`schedule_days.${day}.enabled`, false);
        }
      });
    }
  }, [validDays, formik.values.schedule_days, formik.setFieldValue]);

  // Helper for schedule days
  const handleScheduleDaysChange = (
    day: string,
    field: 'start_time' | 'end_time',
    value: string
  ) => {
    formik.setFieldValue(`schedule_days.${day}.${field}`, value);
  };

  const weekdayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

  // Minimum start time: if start_date is today and the selected day matches today, disallow past times
  const getStartMinTime = (day: string) => {
    const startDateStr = formik.values.start_date;
    if (!startDateStr) return undefined;

    const startDate = new Date(startDateStr);
    const today = new Date();

    const sameDay =
      startDate.getFullYear() === today.getFullYear() &&
      startDate.getMonth() === today.getMonth() &&
      startDate.getDate() === today.getDate() &&
      weekdayNames[startDate.getDay()] === day.toLowerCase();

    if (!sameDay) return undefined;

    const hh = String(today.getHours()).padStart(2, '0');
    const mm = String(today.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  };

  const getDefaultStartTime = (day: string) => {
    const min = getStartMinTime(day);
    return min || '09:00';
  };

  const getDefaultEndTime = () => '17:00';

  // Minimum end time: at least start time, otherwise same as start min when applicable
  const getEndMinTime = (day: string) => {
    const startValue = formik.values.schedule_days?.[day]?.start_time;
    if (startValue) return startValue;
    return getStartMinTime(day);
  };

  const isToday = (dateStr?: string) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    const t = new Date();
    return (
      d.getFullYear() === t.getFullYear() &&
      d.getMonth() === t.getMonth() &&
      d.getDate() === t.getDate()
    );
  };

  const getNowHHMM = () => {
    const t = new Date();
    return `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
  };

  const validateTimes = () => {
    const todayDay = weekdayNames[new Date().getDay()];
    const nowHHMM = getNowHHMM();

    for (const [day, val] of Object.entries(formik.values.schedule_days || {})) {
      if (!val.enabled) continue;

      const start = val.start_time || '';
      const end = val.end_time || '';

      if (start && end && start > end) {
        toast.error('Start time cannot be after end time');
        return false;
      }

      if (formik.values.start_date && isToday(formik.values.start_date)) {
        if (day === todayDay && start && start < nowHHMM) {
          toast.error('Start time cannot be in the past for today');
          return false;
        }
      }
    }
    return true;
  };

  const toggleDayEnabled = (day: string) => {
    const currentEnabled = formik.values.schedule_days[day].enabled;
    formik.setFieldValue(`schedule_days.${day}.enabled`, !currentEnabled);
    if (!currentEnabled && !formik.values.schedule_days[day].start_time) {
      formik.setFieldValue(`schedule_days.${day}.start_time`, getDefaultStartTime(day));
    }
    if (!currentEnabled && !formik.values.schedule_days[day].end_time) {
      formik.setFieldValue(`schedule_days.${day}.end_time`, getDefaultEndTime());
    }
  };

  // Address change
  const handleAddressChange = (address: Address) => {
    formik.setFieldValue('address', address);
    formik.setFieldValue('lat', address.lat || formik.values.lat);
    formik.setFieldValue('lon', address.lon || formik.values.lon);
  };

  // Make sure Google Places autocomplete works in modals
  useEffect(() => {
    // This forces the Google Places dropdown to appear above the modal
    if (showModal) {
      // Set a small timeout to ensure DOM has updated
      const timer = setTimeout(() => {
        // Update any pac-container z-index
        const pacContainers = document.querySelectorAll('.pac-container');
        pacContainers.forEach(container => {
          (container as HTMLElement).style.zIndex = '9999';
          (container as HTMLElement).style.position = 'fixed';
          (container as HTMLElement).style.top = 'auto'; // Let it position naturally
          (container as HTMLElement).style.width = 'auto'; // Allow natural width
          (container as HTMLElement).style.maxWidth = '95vw'; // Don't overflow viewport
        });

        // Ensure modal content allows overflow
        const modalContent = document.querySelector(
          '.schedule-modal .modal-content'
        );
        if (modalContent) {
          (modalContent as HTMLElement).style.overflow = 'visible';
        }

        // Ensure modal body allows overflow
        const modalBody = document.querySelector('.schedule-modal .modal-body');
        if (modalBody) {
          (modalBody as HTMLElement).style.overflow = 'visible';
        }

        // Make the form content overflow visible
        const formContent = document.querySelector('.form-content');
        if (formContent) {
          (formContent as HTMLElement).style.overflow = 'visible';
        }
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [showModal, currentStep]); // Also re-run when step changes since DOM structure changes

  // Reset form when modal is closed - extract to a function to avoid dependency issues
  const handleModalClose = () => {
    formik.resetForm();
    setCurrentStep(0);
    handleClose();
  };

  // Helper for step navigation
  const nextStep = () => {
    if (currentStep < stepTitles.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Validate the current step before proceeding
  const validateAndProceed = async () => {
    const schema =
      currentStep === 0
        ? step1ValidationSchema
        : currentStep === 1
          ? step2ValidationSchema
          : currentStep === 2
            ? step3ValidationSchema
            : step4ValidationSchema;

    try {
      await schema.validate(formik.values, { abortEarly: false });
      nextStep();
    } catch (error) {
      if (error instanceof Yup.ValidationError) {
        const errors: Record<string, string> = {};
        error.inner.forEach(err => {
          if (err.path) {
            errors[err.path] = err.message;
          }
        });
        formik.setErrors(errors);

        // Touch all fields to show errors
        const touchedFields: { [key: string]: boolean } = {};
        Object.keys(errors).forEach(key => {
          touchedFields[key] = true;
        });
        formik.setTouched(touchedFields);

        toast.error('Please complete all required fields to proceed.');
      }
    }
  };

  return (
    <Modal
      show={showModal}
      onHide={handleModalClose}
      centered
      size="lg"
      scrollable={true} // Setting to false to prevent built-in scrolling behavior
      enforceFocus={false} // Important for Google Places to work
      container={document.body}
    >
      <Modal.Header closeButton>
        <h3>Schedule Care Services</h3>
      </Modal.Header>
      <Modal.Body style={{ overflow: 'scroll !important' }}>
        <div className="modal-row modal-form-wrap">
          {/* Stepper Progress Indicator */}
          <div className="stepper-wrapper">
            <div className="stepper-progress">
              {stepTitles.map((title, index) => (
                <div
                  key={index}
                  className={`stepper-step ${
                    index === currentStep ? 'active' : ''
                  } ${index < currentStep ? 'completed' : ''}`}
                  onClick={() => index < currentStep && setCurrentStep(index)}
                >
                  <div className="step-counter">{index + 1}</div>
                  <div className="step-name">{title}</div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={formik.handleSubmit}>
            <div className="form-content">
              {/* Step 1: Caregiver & Patient */}
              {currentStep === 0 && (
                <div className="step-content">
                  <div className="row">
                    <div className="col-md-12 mb-3">
                      <p className="text-muted small">
                        Fields marked with <span style={{ color: "red" }}>*</span> are required
                      </p>
                    </div>
                    <div className="col-md-12">
                      <InputDropdown
                        label="Status "
                        options={statusOptions}
                        className="form-select no-icon"
                        defaultPlaceholder="Select Status"
                        name="status"
                        value={formik.values.status}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                      />
                      {formik.touched.status && formik.errors.status && (
                        <div className="text-danger small">
                          {formik.errors.status}
                        </div>
                      )}
                    </div>
                    <div className="col-md-12">
                      <InputDropdown
                        label="Caregiver "
                        options={assignOptions}
                        className="form-select no-icon"
                        defaultPlaceholder="Select Caregiver"
                        name="caregiver"
                        value={formik.values.caregiver}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        // disabled={
                        //   formik.values.status === 'OpenShift' ||
                        //   formik.values.status === 'Emergency'
                        // }
                      />
                      {formik.touched.caregiver && formik.errors.caregiver && (
                        <div className="text-danger small">
                          {formik.errors.caregiver}
                        </div>
                      )}
                    </div>
                    <div className="col-md-12">
                      <InputDropdown
                        label={<>Member/Patient <span className="text-danger">*</span></>}
                        options={memberOptions || assignOptions}
                        className="form-select no-icon"
                        defaultPlaceholder="Select Member"
                        name="member"
                        value={formik.values.member}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                      />
                      {formik.touched.member && formik.errors.member && (
                        <div className="text-danger small">
                          {formik.errors.member}
                        </div>
                      )}
                    </div>
                    <div className="col-md-12">
                      <InputDropdown
                        label={<>Service Type <span className="text-danger">*</span></>}
                        options={[
                          { id: 'Home care', name: 'Home care' },
                          { id: 'Personal care', name: 'Personal care' },
                          { id: 'Companion care', name: 'Companion care' },
                          { id: 'Respite care', name: 'Respite care' },
                          { id: 'Skilled nursing', name: 'Skilled nursing' },
                          { id: 'Therapy services', name: 'Therapy services' },
                          { id: 'Other', name: 'Other' },
                        ]}
                        className="form-select no-icon"
                        defaultPlaceholder="Select Service Type"
                        name="service_type"
                        value={formik.values.service_type}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                      />
                      {formik.touched.service_type &&
                        formik.errors.service_type && (
                          <div className="text-danger small">
                            {formik.errors.service_type}
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Service Period */}
              {currentStep === 1 && (
                <div className="step-content">
                  <div className="row">
                    <div className="col-md-12 mb-3">
                      <h5>Service Period</h5>
                      <p className="text-muted small">
                        Define the start and end dates for the service.
                      </p>
                    </div>
                    <div className="col-md-6">
                      <DateInputField
                        value={formik.values.start_date}
                        id="start_date"
                        name="start_date"
                        label={<>Start Date <span className="text-danger">*</span></>}
                        className="form-control no-icon"
                        onChange={(
                          e: React.ChangeEvent<HTMLInputElement> | string
                        ) => {
                          const value =
                            typeof e === 'string' ? e : e.target.value;
                          formik.setFieldValue('start_date', value);
                        }}
                        onBlur={formik.handleBlur}
                        min={new Date().toISOString().split('T')[0]}
                      />
                      {formik.touched.start_date &&
                        formik.errors.start_date && (
                          <div className="text-danger small">
                            {formik.errors.start_date}
                          </div>
                        )}
                    </div>
                    <div className="col-md-6">
                      <DateInputField
                        value={formik.values.end_date}
                        id="end_date"
                        name="end_date"
                        label={<>End Date <span className="text-danger">*</span></>}
                        className="form-control no-icon"
                        onChange={(
                          e: React.ChangeEvent<HTMLInputElement> | string
                        ) => {
                          const value =
                            typeof e === 'string' ? e : e.target.value;
                          formik.setFieldValue('end_date', value);
                        }}
                        onBlur={formik.handleBlur}
                        min={
                          formik.values.start_date ||
                          new Date().toISOString().split('T')[0]
                        }
                      />
                      {formik.touched.end_date && formik.errors.end_date && (
                        <div className="text-danger small">
                          {formik.errors.end_date}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Schedule Days */}
              {currentStep === 2 && (
                <div className="step-content">
                  <div className="row">
                    <div className="col-12">
                      <h5 className="mb-3">Schedule Days</h5>
                      <p className="text-muted mb-2">
                        Select the days when care is needed:
                      </p>
                      {Object.values(formik.values.schedule_days).some(
                        (day: {
                          start_time: string;
                          end_time: string;
                          enabled: boolean;
                        }) => day.enabled
                      ) && (
                        <div className="selected-days-summary mb-3">
                          <p className="mb-1">
                            <strong>Selected days:</strong>{' '}
                            {Object.entries(formik.values.schedule_days)
                              .filter(
                                ([, value]: [
                                  string,
                                  {
                                    start_time: string;
                                    end_time: string;
                                    enabled: boolean;
                                  },
                                ]) => value.enabled
                              )
                              .map(
                                ([day]) =>
                                  day.charAt(0).toUpperCase() + day.slice(1)
                              )
                              .join(', ')}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="col-12 mb-4">
                      <div className="row day-selector">
                        {Object.keys(formik.values.schedule_days)
                          .filter(day => !validDays || validDays.has(day))
                          .map(day => (
                          <div className="col-md-3 mb-3" key={day}>
                            <div
                              className="form-check custom-day-check"
                              style={{ display: 'flex', alignItems: 'center' }}
                            >
                              <input
                                className="form-check-input"
                                type="checkbox"
                                id={`${day}_enabled`}
                                checked={
                                  formik.values.schedule_days[day].enabled
                                }
                                onChange={() => toggleDayEnabled(day)}
                              />
                              <label
                                className="form-check-label"
                                htmlFor={`${day}_enabled`}
                              >
                                <span className="day-name">
                                  {day.charAt(0).toUpperCase() + day.slice(1)}
                                </span>
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    {formik.errors.schedule_days &&
                      typeof formik.errors.schedule_days === 'string' && (
                        <div className="col-12 mb-3">
                          <div className="alert alert-info">
                            <p className="mb-0">
                              {formik.errors.schedule_days}
                            </p>
                          </div>
                        </div>
                      )}
                    {Object.keys(formik.values.schedule_days).map(
                      day =>
                        formik.values.schedule_days[day].enabled && (
                          <div className="col-12 mb-3" key={day}>
                            <div className="card schedule-day-card p-3">
                              <h6>
                                {day.charAt(0).toUpperCase() + day.slice(1)}
                              </h6>
                              <div className="row">
                                <div className="col-md-6">
                                  <InputField
                                    type="time"
                                    value={
                                      formik.values.schedule_days[day]
                                        ?.start_time || ''
                                    }
                                    id={`${day}_start_time`}
                                    name={`${day}_start_time`}
                                    label="Start Time"
                                    className="form-control no-icon"
                                    min={getStartMinTime(day)}
                                    onChange={e =>
                                      handleScheduleDaysChange(
                                        day,
                                        'start_time',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                                <div className="col-md-6">
                                  <InputField
                                    type="time"
                                    value={
                                      formik.values.schedule_days[day]
                                        ?.end_time || ''
                                    }
                                    id={`${day}_end_time`}
                                    name={`${day}_end_time`}
                                    label="End Time"
                                    className="form-control no-icon"
                                    min={getEndMinTime(day)}
                                    onChange={e =>
                                      handleScheduleDaysChange(
                                        day,
                                        'end_time',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                    )}
                  </div>
                </div>
              )}

              {/* Step 4: Location & Notes */}
              {currentStep === 3 && (
                <div className="step-content">
                  <div className="row">
                    <div className="col-md-12 mb-3">
                      <h5 className="mb-2">Address Information<span className="text-danger">*</span></h5>
                      <div
                        className="google-places-wrapper"
                        style={{ position: 'relative', zIndex: 1050 }}
                      >
                        <AddressAutocomplete
                          address={formik.values.address}
                          onAddressChange={handleAddressChange}
                          className="google-places-autocomplete"
                        />
                      </div>
                      {/* Zip Code field shown separately if not available from Google Autocomplete */}
                      <div className="mt-3">
                        <label htmlFor="postalCode">Zip Code <span className="text-danger">*</span> </label>
                        <input
                          type="text"
                          id="postalCode"
                          name="address.postalCode"
                          className="form-control"
                          placeholder="Enter Zip Code"
                          value={formik.values.address.postalCode || ''}
                          onChange={e =>
                            formik.setFieldValue(
                              'address.postalCode',
                              e.target.value
                            )
                          }
                          onBlur={formik.handleBlur}
                        />
                        {formik.touched.address?.postalCode &&
                          formik.errors.address?.postalCode && (
                            <div className="text-danger small mt-2">
                              {formik.errors.address.postalCode}
                            </div>
                          )}
                      </div>
                      {formik.touched.address &&
                        formik.errors.address &&
                        typeof formik.errors.address === 'object' && (
                          <div className="text-danger small mt-2">
                            {Object.values(formik.errors.address).map(
                              (error, idx) => (
                                <div key={idx}>{error}</div>
                              )
                            )}
                          </div>
                        )}
                    </div>
                    <div className="col-md-12">
                      <label htmlFor="special_note">Special Notes</label>
                      <textarea
                        id="special_note"
                        name="special_note"
                        className="form-control"
                        placeholder="Enter any special notes or instructions"
                        value={formik.values.special_note}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        rows={3}
                      ></textarea>
                      {formik.touched.special_note &&
                        formik.errors.special_note && (
                          <div className="text-danger small">
                            {formik.errors.special_note}
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Form Navigation */}
            <div className="form-navigation mt-4">
              {currentStep > 0 && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={prevStep}
                >
                  <FaChevronLeft className="me-1" /> Previous
                </button>
              )}

              {currentStep < stepTitles.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary ms-auto"
                  onClick={validateAndProceed}
                >
                  Next <FaChevronRight className="ms-1" />
                </button>
              ) : (
                <CustomButton
                  type="submit"
                  lable="Schedule"
                  className="ms-auto theme-button"
                  disabled={
                    !Object.values(formik.values.schedule_days).some(
                      (day: {
                        start_time: string;
                        end_time: string;
                        enabled: boolean;
                      }) => day.enabled
                    ) ||
                    !formik.isValid ||
                    isSubmitting
                  }
                />
              )}
            </div>
          </form>
        </div>
      </Modal.Body>
    </Modal>
  );
}

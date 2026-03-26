import moment from 'moment';
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import useSWR from 'swr';
import BackButton from '../../../../../components/common/BackButton';
import DashboardNumberCard from '../../../../../components/common/DashboardNumberCard';
import InputField from '../../../../../components/common/InputField';
import Footer from '../../../../../components/layouts/Footer';
import Header from '../../../../../components/layouts/Header';
import Sidebar from '../../../../../components/layouts/Sidebar';
import WeeklyClockView from '../../../../../components/WeeklyClockView';
import { getApiUrl } from '../../../../../config/api';
import { fetcher } from '../../../../../hooks/useEmployees';
import { ImagePath } from '../../../../../theme/ImagePath';

const cardsData = [
  {
    title: 'Total Service hours',
    count: '160 hrs',
    imageSrc: ImagePath.clock1,
  },
  {
    title: 'Total Hours Worked',
    count: '120 hrs',
    imageSrc: ImagePath.clock1,
  },
];

// Format a time difference in minutes as HH:MM for consistent display
const formatMinutes = (totalMinutes: number) => {
  if (!Number.isFinite(totalMinutes) || totalMinutes <= 0) return '00:00';
  const hours = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, '0');
  const minutes = Math.round(totalMinutes % 60)
    .toString()
    .padStart(2, '0');
  return `${hours}:${minutes}`;
};

// Calculate total worked minutes from attendance entries to avoid discrepancies
const calculateWorkedMinutes = (attendance: any[] = []): number => {
  return attendance.reduce((sum, entry) => {
    const inTime = entry?.checkin || entry?.clockIn;
    const outTime = entry?.checkout || entry?.clockOut;
    if (!inTime || !outTime) return sum;

    // Strip milliseconds if present
    const normalize = (timeStr: string) => timeStr.split('.')[0];
    const [inH, inM] = normalize(inTime).split(':').map(Number);
    const [outH, outM] = normalize(outTime).split(':').map(Number);
    if ([inH, inM, outH, outM].some(v => Number.isNaN(v))) return sum;

    const totalMins = outH * 60 + outM - (inH * 60 + inM);
    return totalMins > 0 ? sum + totalMins : sum;
  }, 0);
};

const TalentEVVDetails: React.FC = () => {
  const { id } = useParams();

  // State for date range selection
  const [startDate, setStartDate] = useState<string>(
    moment().startOf('month').format('YYYY-MM-DD')
  );
  const [endDate, setEndDate] = useState<string>(
    moment().endOf('month').format('YYYY-MM-DD')
  );

  // Fetch EVV details data
  const url = getApiUrl(
    `/agency/view-evv/${id}?start_date=${startDate}&end_date=${endDate}`
  );
  const { data } = useSWR(url, fetcher);

  // Extract dynamic data
  const details = data?.data;
  const attendance = details?.attendance || [];

  // Derive total worked time from attendance to keep the header card aligned with rows
  const derivedWorkedMinutes = calculateWorkedMinutes(attendance);
  const derivedWorkedDisplay = `${formatMinutes(derivedWorkedMinutes)} hrs`;

  const cardsDataDynamic = details
    ? [
        {
          title: 'Total Service hours',
          count: `${details.total_hour_assigned ?? 0} hrs`,
          imageSrc: ImagePath.clock1,
        },
        {
          title: 'Total Hours Worked',
          count: derivedWorkedDisplay,
          imageSrc: ImagePath.clock1,
        },
      ]
    : cardsData;

  const caregiverName = details?.name || 'Caregiver';
  const caregiverRole = details?.role || '';

  // Handle date change functions
  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStartDate(e.target.value);
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEndDate(e.target.value);
  };

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <BackButton />
            <div className="talent-evv-details">
              <div className="dashboard-title">
                <h2>
                  {caregiverName} <span>{caregiverRole}</span>
                </h2>
              </div>

              {/* Date Range Selection */}

              <div className="dashbord-card-row mt-3">
                <div className="row">
                  {cardsDataDynamic.map((card, index) => (
                    <div className="col-lg-3 col-md-6" key={index}>
                      <DashboardNumberCard {...card} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="evv-work-calender">
                <div className="date-range-selection mb-4">
                  <div className="row">
                    <div className="col-md-6">
                      <InputField
                        type="date"
                        value={startDate}
                        onChange={handleStartDateChange}
                        id="start_date"
                        name="start_date"
                        label="Start Date"
                        className="form-control no-icon"
                      />
                    </div>
                    <div className="col-md-6">
                      <InputField
                        type="date"
                        value={endDate}
                        onChange={handleEndDateChange}
                        id="end_date"
                        name="end_date"
                        label="End Date"
                        className="form-control no-icon"
                        min={startDate}
                      />
                    </div>
                  </div>
                </div>
                <WeeklyClockView
                  attendance={attendance}
                  payroll={false}
                  start={startDate}
                  end={endDate}
                />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default TalentEVVDetails;

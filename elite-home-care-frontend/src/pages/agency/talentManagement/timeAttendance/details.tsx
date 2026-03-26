import moment from 'moment';
import React, { useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import useSWR from 'swr';
import BackButton from '../../../../components/common/BackButton';
import DashboardNumberCard from '../../../../components/common/DashboardNumberCard';
import InputField from '../../../../components/common/InputField';
import Footer from '../../../../components/layouts/Footer';
import Header from '../../../../components/layouts/Header';
import Sidebar from '../../../../components/layouts/Sidebar';
import WeeklyClockView from '../../../../components/WeeklyClockView';
import { getApiUrl } from '../../../../config/api';
import { fetcher } from '../../../../hooks/useEmployees';
import { ImagePath } from '../../../../theme/ImagePath';

const TalentEVVDetails: React.FC = () => {
  const { id } = useParams();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);

  // Get start_date and end_date from URL parameters
  const urlStartDate = searchParams.get('start_date');
  const urlEndDate = searchParams.get('end_date');

  // State for date range selection with fallback to URL params or current month
  const [startDate, setStartDate] = useState<string>(
    urlStartDate || moment().startOf('month').format('YYYY-MM-DD')
  );
  const [endDate, setEndDate] = useState<string>(
    urlEndDate || moment().endOf('month').format('YYYY-MM-DD')
  );

  // Fetch time attendance details data
  const url = getApiUrl(
    `/agency/time-attendance-details/${id}?start_date=${startDate}&end_date=${endDate}`
  );
  const { data } = useSWR(url, fetcher);

  // Extract dynamic data
  const details = data?.data;
  const cardsDataDynamic = [
    {
      title: 'Total Missed Shifts',
      count: `${details?.total_missed ?? 0}`,
      imageSrc: ImagePath.clock1,
    },
    {
      title: 'Total Late Feature',
      count: `${details?.total_att_percent ?? 0}%`,
      imageSrc: ImagePath.clock1,
    },
    {
      title: 'Total Attendance',
      count: `${details?.total_amount ?? 0}`,
      imageSrc: ImagePath.clock1,
    },
    {
      title: 'Total Amount',
      count: `${details?.total_amount ?? 0}`,
      imageSrc: ImagePath.clock1,
    },
  ];

  const attendance = details?.attendance || [];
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
                <WeeklyClockView
                  attendance={attendance}
                  payroll={true}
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

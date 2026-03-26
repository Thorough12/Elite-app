/* eslint-disable @typescript-eslint/no-explicit-any */
import moment from 'moment';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useSWR from 'swr';
import Pagination from '../../../../components/common/Tables/Pagination';
import Footer from '../../../../components/layouts/Footer';
import Header from '../../../../components/layouts/Header';
import Sidebar from '../../../../components/layouts/Sidebar';
import Schedul from '../../../../components/Schedul';
import { getApiUrl } from '../../../../config/api';
import { get } from '../../../../utils/apiUtils';

const patientColumns = [
  { key: 'name', label: "Caregiver's Name" },
  { key: 'role', label: 'Role' },
  { key: 'assigned_work', label: 'Assigned Work' },
  { key: 'actual_work', label: 'Completed Shifts' },
  { key: 'missing_count', label: 'Total Missed Shifts' },
  { key: 'total_late_count', label: 'Late Shifts' },
];

// ...existing code...

const TimeAttendance: React.FC = () => {
  // State for date range selection
  const [startDate, setStartDate] = useState<string>(
    moment().startOf('month').format('YYYY-MM-DD')
  );
  const [endDate, setEndDate] = useState<string>(
    moment().endOf('month').format('YYYY-MM-DD')
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const apiUrl = getApiUrl(
    `/agency/time-attendance?start_date=${startDate}&end_date=${endDate}&page_size=${pageSize}&page=${page}`
  );
  const { data: response, isLoading } = useSWR(apiUrl, get);

  console.log(response, 'data');

  const evvData = (response as any)?.data?.data?.evv || [];
  const pagination = (response as any)?.data?.data?.pagination || {};
  const data = Array.isArray(evvData) ? evvData : [];
  const totalItems = pagination.total_items || 0;
  const totalPages = pagination.total_pages || 1;

  const navigate = useNavigate();

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-left">
              <div className="scheduling-part">
                <div className="dashboard-title">
                  <h2>Time & Attendance</h2>
                </div>
                <Schedul
                  data={data}
                  columns={patientColumns}
                  headingTitle="Listing"
                  showDateRange={true}
                  startDate={startDate}
                  endDate={endDate}
                  onDateRangeChange={(start, end) => {
                    setStartDate(start);
                    setEndDate(end);
                  }}
                  onView={patient =>
                    navigate(
                      `/agency/talent/time-attendance/${patient.id}?start_date=${startDate}&end_date=${endDate}`
                    )
                  }
                  loading={isLoading}
                />
                <Pagination
                  currentPage={page}
                  pageSize={pageSize}
                  totalItems={totalItems}
                  totalPages={totalPages}
                  onPageChange={setPage}
                  onPageSizeChange={setPageSize}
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

export default TimeAttendance;

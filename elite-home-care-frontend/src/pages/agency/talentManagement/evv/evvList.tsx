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
import { fetcher } from '../../../../hooks/useEmployees';

const patientColumns = [
  { key: 'name', label: "Caregiver's Name" },
  { key: 'role', label: 'Role' },
  { key: 'assigned_work', label: 'Total Service Hours' },
  { key: 'actual_work', label: 'Total Hours Worked' },
];

const TalentEVV: React.FC = () => {
  const [startDate, setStartDate] = useState(
    moment().startOf('month').format('YYYY-MM-DD')
  );
  const [endDate, setEndDate] = useState(
    moment().endOf('month').format('YYYY-MM-DD')
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const handleDateRangeChange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
    setPage(1); // Reset to first page when date range changes
  };

  const url = getApiUrl(
    `/agency/view-evv?start_date=${startDate}&end_date=${endDate}&page_size=${pageSize}&page=${page}`
  );
  const { data } = useSWR(url, fetcher);

  // Use API data if available, fallback to static
  const evvRows = data?.data?.evv || [];
  const totalItems = data?.data?.pagination?.total_items || 0;
  const totalPages = data?.data?.pagination?.total_pages || 0;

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
                  <h2>EVV</h2>
                </div>
                <Schedul
                  data={evvRows}
                  columns={patientColumns}
                  headingTitle="Listing"
                  showDateRange={true}
                  startDate={startDate}
                  endDate={endDate}
                  onDateRangeChange={handleDateRangeChange}
                  onView={patient => {
                    // Extract month from startDate for navigation
                    const month = moment(startDate).month() + 1; // Convert to 1-12 range
                    navigate(`/agency/talent/evv/${patient.id}?month=${month}`);
                  }}
                />
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  pageSize={pageSize}
                  totalItems={totalItems}
                  onPageChange={setPage}
                  onPageSizeChange={setPageSize}
                  showSizeOptions={true}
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

export default TalentEVV;

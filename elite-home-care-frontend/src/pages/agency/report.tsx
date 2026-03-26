import { useState } from 'react';
import DatePicker from 'react-datepicker';
import Footer from '../../components/layouts/Footer';
import Header from '../../components/layouts/Header';
import Sidebar from '../../components/layouts/Sidebar';

import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  RadialLinearScale,
  Title,
  Tooltip,
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';
import moment from 'moment';
import useSWR from 'swr';
import { getApiUrl } from '../../config/api';
import { fetcher } from '../../hooks/useEmployees';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
  PointElement,
  Filler,
  RadialLinearScale
);

const options = {
  responsive: true,
  plugins: {
    legend: {
      position: 'top' as const,
    },
  },
};

const AgencyReport: React.FC = () => {
  const [startDate, setStartDate] = useState<Date | null>(
    moment(new Date()).startOf('month').toDate()
  );
  const [endDate, setEndDate] = useState<Date | null>(
    moment(new Date()).endOf('month').toDate()
  );

  const url = getApiUrl(
    `/agency/reports?start_date=${
      startDate ? startDate.toISOString().split('T')[0] : ''
    }&end_date=${endDate ? endDate.toISOString().split('T')[0] : ''}`
  );
  const { data: reportData } = useSWR(url, fetcher);

  const bar_months = reportData?.data?.bar_months || [];
  const bar_caregiver_value = reportData?.data?.bar_caregiver_value || [];
  const bar_client_value = reportData?.data?.bar_client_value || [];

  const discharge_status = reportData?.data?.discharge_status || [];
  const discharge_status_value = reportData?.data?.discharge_status_value || [];

  const eligibility_status = reportData?.data?.eligibility_status || [];
  const eligibility_status_value =
    reportData?.data?.eligibility_status_value || [];

  const schedule_status = reportData?.data?.schedule_status || [];
  const schedule_status_value = reportData?.data?.schedule_status_value || [];

  const referral_source_status = reportData?.data?.referral_source_status || [];
  const referral_source_status_value =
    reportData?.data?.referral_source_status_value || [];

  const data_bar_caregiver_value = {
    labels: bar_months,
    datasets: [
      {
        fill: true,
        label: 'Caregiver Census',
        data: bar_caregiver_value,
        backgroundColor: '#9668e0',
      },
    ],
  };

  const data_bar_client_value = {
    labels: bar_months,
    datasets: [
      {
        fill: true,
        label: 'Patient Care Growth',
        data: bar_client_value,
        backgroundColor: '#9668e0',
      },
    ],
  };

  const pieData_discharge_status = {
    labels: discharge_status,
    datasets: [
      {
        label: 'Numbers',
        data: discharge_status_value,
        borderWidth: 1,
        backgroundColor: [
          'rgba(255, 99, 132, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(255, 206, 86, 0.2)',
          'rgba(75, 192, 192, 0.2)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(255, 206, 86, 0.2)',
          'rgba(75, 192, 192, 0.2)',
        ],
      },
    ],
  };

  const pieData_eligibility_status = {
    labels: eligibility_status,
    datasets: [
      {
        label: 'Numbers',
        data: eligibility_status_value,
        borderWidth: 1,
        backgroundColor: [
          'rgba(255, 99, 132, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(255, 206, 86, 0.2)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(255, 206, 86, 0.2)',
        ],
      },
    ],
  };

  const pieData_schedule_status = {
    labels: schedule_status,
    datasets: [
      {
        label: 'Numbers',
        data: schedule_status_value,
        borderWidth: 1,
        backgroundColor: [
          'rgba(255, 99, 132, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(255, 206, 86, 0.2)',
          'rgba(75, 192, 192, 0.2)',
          'rgba(153, 102, 255, 0.2)',
          'rgba(255, 159, 64, 0.2)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(255, 206, 86, 0.2)',
          'rgba(75, 192, 192, 0.2)',
          'rgba(153, 102, 255, 0.2)',
          'rgba(255, 159, 64, 0.2)',
        ],
      },
    ],
  };

  const pieData_referral_source_status = {
    labels: referral_source_status,
    datasets: [
      {
        label: 'Numbers',
        data: referral_source_status_value,
        borderWidth: 1,
        backgroundColor: [
          'rgba(255, 99, 132, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(255, 206, 86, 0.2)',
          'rgba(75, 192, 192, 0.2)',
          'rgba(153, 102, 255, 0.2)',
          'rgba(255, 159, 64, 0.2)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 0.2)',
          'rgba(54, 162, 235, 0.2)',
          'rgba(255, 206, 86, 0.2)',
          'rgba(75, 192, 192, 0.2)',
          'rgba(153, 102, 255, 0.2)',
          'rgba(255, 159, 64, 0.2)',
        ],
      },
    ],
  };

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div
              className="dashboard-title"
              style={{ display: 'flex', justifyContent: 'space-between' }}
            >
              <h1 className="h3">Performance</h1>
              <div className="pr-table-dropwrap d-flex align-items-center">
                <div className="pr-table-drop__item">
                  <label>Start Date:</label>
                  <DatePicker
                    className="form-select"
                    selected={startDate}
                    wrapperClassName="ss-date-picker ss-graph-date-picker"
                    onChange={(date: Date | null) => setStartDate(date)}
                  />
                </div>
                <div className="pr-table-drop__item">
                  <label>End Date:</label>
                  <DatePicker
                    className="form-select"
                    selected={endDate}
                    wrapperClassName="ss-date-picker ss-graph-date-picker"
                    onChange={(date: Date | null) => setEndDate(date)}
                  />
                </div>
              </div>
            </div>
            <div className="report-graph-holder">
              <div className="row">
                <div className="col-lg-8">
                  <div className="graph-card">
                    <div className="graph-title-wraper">
                      <h4>Patient Care Growth</h4>
                    </div>

                    <div className="graph-holder">
                      <Bar options={options} data={data_bar_client_value} />
                    </div>
                  </div>
                </div>
                <div className="col-lg-4">
                  <div className="graph-card">
                    <div className="graph-title-wraper">
                      <h4>Discharge Summary</h4>
                    </div>
                    <div className="graph-holder no-border">
                      <Pie data={pieData_discharge_status} />
                    </div>
                  </div>
                </div>

                <div className="col-lg-4">
                  <div className="graph-card">
                    <div className="graph-title-wraper">
                      <h4>Member Distribution by Payer Source</h4>
                    </div>

                    <div className="graph-holder no-border">
                      <Pie data={pieData_eligibility_status} />
                    </div>
                  </div>
                </div>
                <div className="col-lg-4">
                  <div className="graph-card">
                    <div className="graph-title-wraper">
                      <h4>Visit Completion Rate</h4>
                    </div>
                    <div className="graph-holder no-border">
                      <Pie data={pieData_schedule_status} />
                    </div>
                  </div>
                </div>
                <div className="col-lg-4">
                  <div className="graph-card">
                    <div className="graph-title-wraper">
                      <h4>Top Referral Sources</h4>
                    </div>
                    <div className="graph-holder no-border">
                      <Pie data={pieData_referral_source_status} />
                    </div>
                  </div>
                </div>
                <div className="col-lg-12">
                  <div className="graph-card">
                    <div className="graph-title-wraper flex-column">
                      <h4>Caregiver Census</h4>
                    </div>
                    <div className="graph-holder no-border">
                      <Line options={options} data={data_bar_caregiver_value} />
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

export default AgencyReport;

import React from 'react';
import useSWR from 'swr';
import WellcomeBanner from '../components/common/WellcomeBanner';
import DashboardCard from '../components/DashboardCard';
import DashboardSchedul from '../components/DashboardSchedul';
import Footer from '../components/layouts/Footer';
import Header from '../components/layouts/Header';
import Sidebar from '../components/layouts/Sidebar';
import { getApiUrl } from '../config/api';
import { fetcher } from '../hooks/useEmployees';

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
import { Bar, Pie } from 'react-chartjs-2';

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

const Overview: React.FC = () => {
  const url = getApiUrl('/agency/dashboard');
  const { data, isLoading, mutate } = useSWR(url, fetcher);

  // Extract top-level values from data?.data
  const patient_count = data?.data?.patient_count;
  const caregiver_count = data?.data?.caregiver_count;
  const emergency_count = data?.data?.emergency_count;
  const employee_count = data?.data?.employee_count;
  const total_shift = data?.data?.total_shift;
  const schedule = data?.data?.schedule;
  const months = data?.data?.months;
  const client_counts = data?.data?.client_counts;
  // const client_counts = [10, 20, 15, 25, 30, 28, 35, 40, 38, 45, 50, 55];

  const docu_fill_title = data?.data?.docu_fill_title;
  const docu_fill_value = data?.data?.docu_fill_value;

  const pieData_docu_fill_title = {
    labels: docu_fill_title,
    datasets: [
      {
        label: 'Numbers',
        data: docu_fill_value,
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

  const data_bar_caregiver_value = {
    labels: months,
    datasets: [
      {
        fill: true,
        label: 'Clients',
        data: client_counts,
        backgroundColor: '#9668e0',
      },
    ],
  };

  const max_client_count = Math.max(...(client_counts || [0]));

  const normalized_max = Math.max(10, Math.ceil(max_client_count / 10) * 10);

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
    scales: {
      y: {
        min: 0,
        max: normalized_max,
        ticks: {
          stepSize: 10,
          precision: 0,
        },
      },
    },
  };

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          {isLoading ? (
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(15, 15, 15, 0.8)',
                zIndex: 9999,
              }}
            >
              <div className="spinner-overlay">
                <div
                  style={{
                    width: 64,
                    height: 64,
                    border: '8px solid #f3f3f3',
                    borderTop: '8px solid #9668e0',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                  }}
                />
                <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
              </div>
            </div>
          ) : (
            <div className="container-fluid">
              <div className="dashboard-left">
                <WellcomeBanner />
                <DashboardCard
                  patient_count={patient_count}
                  caregiver_count={caregiver_count}
                  emergency_count={emergency_count}
                  total_shift={total_shift}
                  employee_count={employee_count}
                />

                <div className="report-graph-holder mb-5">
                  <div className="row">
                    <div className="col-lg-8">
                      <div className="graph-card">
                        <div className="graph-title-wraper">
                          <h4>Patient Care Growth</h4>
                          <div className="pr-table-dropwrap d-flex align-items-center">
                            {/* <div className="pr-table-drop__item">
                            <label>Year:</label>
                            <Form.Select aria-label="Default select example">
                              <option value="Medicare">2025</option>
                              <option value="Insurance">2024</option>
                              <option value="Medicaid">2023</option>
                            </Form.Select>
                          </div> */}
                          </div>
                        </div>

                        <div className="graph-holder">
                          <Bar
                            options={options}
                            data={data_bar_caregiver_value}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-4">
                      <div className="graph-card">
                        <div className="graph-title-wraper">
                          <h4>Document Compliance Status</h4>
                        </div>

                        <div className="graph-holder no-border">
                          <Pie data={pieData_docu_fill_title} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="scheduling-part">
                  <div className="dashboard-title">
                    <h2>Scheduling</h2>
                  </div>
                  <DashboardSchedul schedule={schedule} mutate={mutate} />
                </div>
              </div>
            </div>
          )}
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Overview;

import React from 'react';
import useSWR from 'swr';
import WellcomeBanner from '../../components/common/WellcomeBanner';
import DashboardCard from '../../components/DashboardCard';
import DashboardSchedul from '../../components/DashboardSchedulOffice';
import Footer from '../../components/layouts/Footer';
import Header from '../../components/layouts/Header';
import Sidebar from '../../components/layouts/Sidebar';
import { getApiUrl } from '../../config/api';
import { fetcher } from '../../hooks/useEmployees';

const Dashboard: React.FC = () => {
  const url = getApiUrl('/agency/dashboard');
  const { data, isLoading } = useSWR(url, fetcher);

  // Extract top-level values from data?.data
  const patient_count = data?.data?.patient_count;
  const caregiver_count = data?.data?.caregiver_count;
  const emergency_count = data?.data?.emergency_count;
  const employee_count = data?.data?.employee_count;
  const total_shift = data?.data?.total_shift;
  const task = data?.data?.task;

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

                <div className="scheduling-part">
                  <div className="dashboard-title">
                    <h2>Tasks</h2>
                  </div>
                  <DashboardSchedul task={task} />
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

export default Dashboard;

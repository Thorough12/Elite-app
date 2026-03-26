/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useSWR from 'swr';
import CustomButton from '../../components/common/CustomButton';
import PayrollCard from '../../components/common/PayrollCard';
import Footer from '../../components/layouts/Footer';
import Header from '../../components/layouts/Header';
import Sidebar from '../../components/layouts/Sidebar';
import Schedul, { Patient } from '../../components/Schedul';
import { ENDPOINTS, getApiUrl } from '../../config/api';
import { get, patch, post } from '../../utils/apiUtils';

// Define the payroll data interface based on the API response
interface PayrollData {
  id: string;
  caregiver: string;
  agency: string;
  period_start: string;
  period_end: string;
  assigned_hours: number;
  total_hours: number;
  pay_rate: number;
  gross_pay: number;
  deductions: number;
  net_pay: number;
  status: string;
  notes: string | null;
  [key: string]: string | number | null; // Index signature to match Patient type
}

interface PayrollResponse {
  data: {
    payroll: PayrollData[];
    total_payroll: number;
    pagination: {
      page: number;
      page_size: number;
      total_pages: number;
      total_items: number;
    };
  };
}

const patientColumns = [
  { key: 'caregiver', label: "Caregiver's Name" },
  { key: 'agency', label: 'Agency' },
  { key: 'assigned_hours', label: 'Assigned Hours' },
  { key: 'total_hours', label: 'Total Hours Worked' },
  { key: 'gross_pay', label: 'Gross Pay' },
  { key: 'net_pay', label: 'Net Pay' },
  { key: 'status', label: 'Payment Status' },
];

const Payroll: React.FC = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editPatient, setEditPatient] = useState<Patient | null>(null);
  const [editStatus, setEditStatus] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  // Function to handle PATCH status update
  const handleSaveStatus = async (mutate: any) => {
    if (!editPatient) return;
    setIsSaving(true);
    try {
      const apiUrl = getApiUrl(`${ENDPOINTS.AGENCY.PAYROLL}/${editPatient.id}`);
      await patch(apiUrl, { status: editStatus });
      setShowEditModal(false);
      mutate();
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  // SWR fetcher function
  const fetcher = async (url: string): Promise<PayrollResponse> => {
    const response = await get<PayrollResponse>(url);
    if (response && response.data) {
      return response.data;
    }
    throw new Error(response.error || 'Failed to fetch payroll data');
  };

  // Function to handle payroll generation
  const handleGeneratePayroll = async () => {
    setIsGenerating(true);
    try {
      const apiUrl = getApiUrl(ENDPOINTS.AGENCY.PAYROLL);
      // Use built-in post function from apiUtils
      await post(apiUrl, {
        start_date: startDate,
        end_date: endDate,
      });
    } catch (err: any) {
      console.log(err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Function to handle date range change for filtering
  const handleDateRangeChange = (startDate: string, endDate: string) => {
    setFilterStartDate(startDate);
    setFilterEndDate(endDate);
  };

  // Use SWR for data fetching with caching
  const apiUrl = getApiUrl(ENDPOINTS.AGENCY.PAYROLL);
  // Build query parameters for filtering
  const queryParams = new URLSearchParams();
  if (filterStartDate) queryParams.append('start_date', filterStartDate);
  if (filterEndDate) queryParams.append('end_date', filterEndDate);
  const urlWithParams = queryParams.toString()
    ? `${apiUrl}?${queryParams.toString()}`
    : apiUrl;

  const {
    data: payrollResponse,
    error,
    isLoading,
    mutate,
  } = useSWR(urlWithParams, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    refreshInterval: 0, // Disable auto-refresh, can be enabled if needed
  });

  // Extract payroll data from the response
  const payrollData = payrollResponse?.data?.payroll || [];

  // Function to format payroll data for display
  const getDisplayData = (data: PayrollData[]): Patient[] => {
    return data.map(item => ({
      id: item.id,
      caregiver: item.caregiver,
      agency: item.agency,
      assigned_hours: `${item.assigned_hours} hrs`,
      total_hours: `${item.total_hours} hrs`,
      gross_pay: `$${item.gross_pay.toFixed(2)}`,
      net_pay: `$${item.net_pay.toFixed(2)}`,
      status: item.status.charAt(0).toUpperCase() + item.status.slice(1),
    }));
  };

  // Log data and errors for debugging
  if (payrollResponse) {
    console.log('Payroll data:', payrollResponse);
  }
  if (error) {
    console.error('Error fetching payroll data:', error);
  }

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
                  <h2>Payroll</h2>
                </div>

                <ul
                  className="payrollcard-ul"
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <li>
                    <PayrollCard total={payrollResponse?.data.total_payroll} />
                  </li>
                  <li>
                    {/* Date range selection */}
                    <div>
                      <div>
                        <label htmlFor="start-date">Start Date:</label>
                        <input
                          id="start-date"
                          type="date"
                          value={startDate}
                          onChange={e => setStartDate(e.target.value)}
                          style={{ marginLeft: 8 }}
                          max={today}
                          className="form-control"
                        />
                      </div>
                      <div>
                        <label htmlFor="end-date">End Date:</label>
                        <input
                          id="end-date"
                          type="date"
                          value={endDate}
                          max={today}
                          onChange={e => setEndDate(e.target.value)}
                          style={{ marginLeft: 8 }}
                          className="form-control"
                        />
                      </div>
                      <div
                        style={{
                          marginTop: 8,
                          display: 'flex',
                          alignItems: 'center',
                          width: '100%',
                          justifyContent: 'center',
                        }}
                      >
                        <CustomButton
                          lable={
                            isGenerating ? 'Generating...' : 'Generate Payroll'
                          }
                          onClick={handleGeneratePayroll}
                          disabled={isGenerating || !startDate || !endDate}
                        />
                      </div>
                    </div>
                  </li>
                </ul>
                {isLoading ? (
                  <div className="payroll-skeleton-loader">
                    {/* Skeleton loader for payroll table */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px',
                      }}
                    >
                      {[...Array(5)].map((_, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: 'flex',
                            gap: '12px',
                            alignItems: 'center',
                          }}
                        >
                          <div
                            style={{
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              background: '#e0e0e0',
                            }}
                          />
                          <div
                            style={{
                              flex: 1,
                              height: 20,
                              background: '#e0e0e0',
                              borderRadius: 4,
                            }}
                          />
                          <div
                            style={{
                              width: 80,
                              height: 20,
                              background: '#e0e0e0',
                              borderRadius: 4,
                            }}
                          />
                          <div
                            style={{
                              width: 80,
                              height: 20,
                              background: '#e0e0e0',
                              borderRadius: 4,
                            }}
                          />
                          <div
                            style={{
                              width: 80,
                              height: 20,
                              background: '#e0e0e0',
                              borderRadius: 4,
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : error ? (
                  <div>Error loading payroll data: {error.message}</div>
                ) : (
                  <Schedul
                    data={getDisplayData(payrollData)}
                    columns={patientColumns}
                    headingTitle="Listing"
                    showDateRange={true}
                    startDate={filterStartDate}
                    endDate={filterEndDate}
                    onDateRangeChange={handleDateRangeChange}
                    onView={row => {
                      navigate(`/agency/talent/payroll/${row.id}`);
                    }}
                    onEdit={patient => {
                      setEditPatient(patient);
                      setEditStatus(
                        typeof patient.status === 'string' ? patient.status : ''
                      );
                      setShowEditModal(true);
                    }}
                  />
                )}
                {/* Edit Status Modal */}
                {showEditModal && editPatient && (
                  <div
                    className="modal-overlay"
                    style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'rgba(150,103,224,0.10)',
                      zIndex: 999,
                    }}
                  >
                    <div
                      className="modal-content"
                      style={{
                        background: 'var(--white)',
                        padding: 32,
                        borderRadius: 30,
                        maxWidth: 420,
                        margin: '100px auto',
                        boxShadow: '0px 4px 40px 0px rgba(71, 57, 114, 0.07)',
                      }}
                    >
                      <h3
                        style={{
                          fontFamily: 'var(--heading-font)',
                          fontWeight: 600,
                          fontSize: 24,
                          color: '#634b9f',
                          marginBottom: 18,
                          textAlign: 'center',
                        }}
                      >
                        Edit Status for {editPatient.caregiver}
                      </h3>
                      <div style={{ margin: '24px 0' }}>
                        <label
                          htmlFor="status-select"
                          style={{
                            fontWeight: 500,
                            color: '#634b9f',
                            marginRight: 8,
                          }}
                        >
                          Status:
                        </label>
                        <select
                          id="status-select"
                          value={editStatus}
                          onChange={e => setEditStatus(e.target.value)}
                          className="form-select"
                          style={{
                            borderRadius: 20,
                            border: '1px solid #e9e5f3',
                            fontFamily: 'var(--heading-font)',
                            fontWeight: 500,
                            fontSize: 16,
                            color: '#634b9f',
                            padding: '10px 16px',
                            width: '100%',
                            maxWidth: 220,
                            background: 'var(--white)',
                          }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Paid">Paid</option>
                        </select>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'flex-end',
                          gap: 12,
                        }}
                      >
                        <button
                          className="btn btn-secondary"
                          style={{
                            borderRadius: 100,
                            padding: '12px 32px',
                            fontWeight: 600,
                            fontFamily: 'var(--heading-font)',
                            fontSize: 16,
                            border: '2px solid #d2ceda',
                            background: '#d2ceda',
                            color: '#7c7c7c',
                            marginRight: 8,
                            cursor: isSaving ? 'not-allowed' : 'pointer',
                          }}
                          onClick={() => setShowEditModal(false)}
                          disabled={isSaving}
                        >
                          Cancel
                        </button>
                        <button
                          className="btn btn-primary"
                          style={{
                            borderRadius: 100,
                            padding: '12px 40px',
                            fontWeight: 600,
                            fontFamily: 'var(--heading-font)',
                            fontSize: 16,
                            border: '2px solid var(--primary-color)',
                            background: 'var(--primary-color)',
                            color: '#fff',
                            transition: 'all 0.3s ease',
                          }}
                          onClick={() => handleSaveStatus(mutate)}
                          disabled={isSaving || !editStatus}
                        >
                          {isSaving ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Payroll;

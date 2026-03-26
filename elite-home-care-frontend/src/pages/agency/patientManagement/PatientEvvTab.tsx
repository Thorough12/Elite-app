/* eslint-disable @typescript-eslint/no-explicit-any */
import moment from 'moment';
import React, { useCallback, useEffect, useState } from 'react';
import { Form, Modal } from 'react-bootstrap';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import CustomButton from '../../../components/common/CustomButton';
import Pagination from '../../../components/common/Tables/Pagination';
import Schedul, { Patient } from '../../../components/Schedul';
import { getApiUrl } from '../../../config/api';
import { get, patch } from '../../../utils/apiUtils';

interface EvvRecord {
  id: string;
  caregiver_name: string;
  service_date: string;
  service_time: string;
  status: string;
  is_assigned: boolean;
}

interface EvvApiResponse {
  data: {
    client_view_evv: EvvRecord[];
    tolerance_range: string;
    pagination: {
      page: number;
      page_size: number;
      total_pages: number;
      total_items: number;
    };
  };
}

interface PatientEvvTabProps {
  patientId: string;
  mutate: () => void;
}

const patientColumns = [
  { key: 'name', label: "Caregiver's Name" },
  { key: 'assigned_hour', label: 'Assigned Hours' },
  { key: 'attendance_hour', label: 'Attendance Hours' },
];

const PatientEvvTab: React.FC<PatientEvvTabProps> = ({ patientId, mutate }) => {
  const [modalShow, setModalShow] = useState(false);
  const [startDate, setStartDate] = useState(
    moment().startOf('month').format('YYYY-MM-DD')
  );
  const [endDate, setEndDate] = useState(
    moment().endOf('month').format('YYYY-MM-DD')
  );
  const [selectedToleranceRange, setSelectedToleranceRange] = useState<
    number | null
  >(null);
  const [isSubmittingTolerance, setIsSubmittingTolerance] = useState(false);

  // EVV data state
  const [evvData, setEvvData] = useState<EvvRecord[]>([]);
  const [isLoadingEvv, setIsLoadingEvv] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [toleranceRange, setToleranceRange] = useState<string>('100ft');
  const [pageSize, setPageSize] = useState(5);

  // Helper function to format tolerance range display
  const formatToleranceRange = (range: string): string => {
    // Ensure the string has proper spacing (e.g., "1200ft" -> "1200 ft")
    return range.replace(/(\d+)([a-zA-Z]+)/, '$1 $2');
  };

  // Fetch EVV data from API
  const fetchEvvData = useCallback(
    async (
      startDateParam?: string,
      endDateParam?: string,
      page = currentPage
    ) => {
      setIsLoadingEvv(true);

      const fetchStartDate = startDateParam || startDate;
      const fetchEndDate = endDateParam || endDate;

      try {
        const url = getApiUrl(
          `/agency/client-view-evv/${patientId}?start_date=${fetchStartDate}&end_date=${fetchEndDate}&page_size=${pageSize}&page=${page}`
        );

        const response = await get<EvvApiResponse>(url);
        console.log('EVV API Response:', response);

        if (response.isSuccess && response.data) {
          const responseData = response.data.data;
          console.log(responseData, 'asdasdasdsad');
          // Ensure data is an array
          const dataArray = Array.isArray(responseData.client_view_evv)
            ? responseData.client_view_evv
            : [];
          setEvvData(dataArray);
          setTotalPages(responseData.pagination.total_pages || 1);
          setTotalRecords(responseData.pagination.total_items || 0);
          setCurrentPage(responseData.pagination.page || 1);
          // Set the tolerance range from API response
          setToleranceRange(responseData.tolerance_range || '100ft');
        } else {
          console.error('API response error:', response);
          setEvvData([]);
          setTotalPages(1);
          setTotalRecords(0);
          setCurrentPage(1);
        }
      } catch (error) {
        console.error('Error fetching EVV data:', error);
        setEvvData([]);
        setTotalPages(1);
        setTotalRecords(0);
        setCurrentPage(1);
      } finally {
        setIsLoadingEvv(false);
      }
    },
    [patientId, pageSize, startDate, endDate, currentPage]
  );

  const navigate = useNavigate();

  // Load EVV data when component mounts or date/page/pageSize changes
  useEffect(() => {
    fetchEvvData();
  }, [startDate, endDate, currentPage, pageSize, fetchEvvData]);

  // Handle date range change
  const handleDateRangeChange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
    setCurrentPage(1); // Reset to first page when date range changes
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Handle page size change
  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when page size changes
  };

  // Convert EVV records to Patient format for Schedul component
  const convertedEvvData = Array.isArray(evvData)
    ? evvData.map(
        (record: any): Patient => ({
          id: record.id,
          name: record.name,
          assigned_hour: record.assigned_hour,
          attendance_hour: record.attendance_hour,
        })
      )
    : [];

  // Function to handle setting tolerance range
  const handleSetToleranceRange = async () => {
    if (selectedToleranceRange === null) {
      toast.error('Please select a tolerance range');
      return;
    }

    setIsSubmittingTolerance(true);

    try {
      const url = getApiUrl(`/agency/tolerance-range/${patientId}`);

      const { isSuccess } = await patch(url, {
        tolerance_distance_for_evv: selectedToleranceRange,
      });

      if (isSuccess) {
        setModalShow(false);
        // Refresh the EVV data to get updated tolerance range
        fetchEvvData();
        // Also refresh the patient data
        mutate();
      }
    } catch (err) {
      console.error('Error setting tolerance range:', err);
    } finally {
      setIsSubmittingTolerance(false);
    }
  };

  console.log(convertedEvvData, 'hola');

  return (
    <>
      <div className="dashboard-title has-button">
        <h2 className="h3">EVV</h2>

        <div className="d-flex align-items-center">
          <div className="data-label">
            <label>Tolerant range:</label>
            <p>{formatToleranceRange(toleranceRange)}</p>
          </div>
          <CustomButton
            lable="Set tolerant range"
            onClick={() => {
              // Parse the numeric value from tolerance range string (e.g., "1200ft" -> 1200)
              const numericValue =
                parseInt(toleranceRange.replace(/\D/g, '')) || 100;
              setSelectedToleranceRange(numericValue);
              setModalShow(true);
            }}
          />
        </div>
      </div>

      <Schedul
        data={convertedEvvData}
        columns={patientColumns}
        headingTitle="Listing"
        showDateRange={true}
        startDate={startDate}
        endDate={endDate}
        onDateRangeChange={handleDateRangeChange}
        onView={patient => {
          // Extract month from start date for navigation compatibility
          const month = moment(startDate).month() + 1;
          navigate(`/agency/talent/evv/${patient.id}?month=${month}`);
        }}
        loading={isLoadingEvv}
      />

      {/* No Data Found Message */}
      {!isLoadingEvv && convertedEvvData.length === 0 && (
        <div className="no-record">
          <p>No Data Found</p>
        </div>
      )}

      {/* Pagination Controls */}
      {totalRecords > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalItems={totalRecords}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          showSizeOptions={true}
        />
      )}

      {/* Tolerance Range Modal */}
      <Modal
        show={modalShow}
        onHide={() => setModalShow(false)}
        aria-labelledby="contained-modal-title-vcenter"
        centered
      >
        <Modal.Header closeButton>
          <h3>Set tolerant range</h3>
        </Modal.Header>
        <Modal.Body>
          <div className="modal-row modal-form-wrap">
            <form action="">
              <div className="row">
                <div className="col-md-12">
                  <Form className="check-box-row">
                    <Form.Check
                      type="radio"
                      id="radio1"
                      name="myRadios"
                      label="100 ft"
                      value={100}
                      checked={selectedToleranceRange === 100}
                      onChange={() => setSelectedToleranceRange(100)}
                    />
                    <Form.Check
                      type="radio"
                      id="radio2"
                      name="myRadios"
                      label="200 ft"
                      value={200}
                      checked={selectedToleranceRange === 200}
                      onChange={() => setSelectedToleranceRange(200)}
                    />
                    <Form.Check
                      type="radio"
                      id="radio3"
                      name="myRadios"
                      label="400 ft"
                      value={400}
                      checked={selectedToleranceRange === 400}
                      onChange={() => setSelectedToleranceRange(400)}
                    />
                    <Form.Check
                      type="radio"
                      id="radio4"
                      name="myRadios"
                      label="600 ft"
                      value={600}
                      checked={selectedToleranceRange === 600}
                      onChange={() => setSelectedToleranceRange(600)}
                    />
                    <Form.Check
                      type="radio"
                      id="radio5"
                      name="myRadios"
                      label="900 ft"
                      value={900}
                      checked={selectedToleranceRange === 900}
                      onChange={() => setSelectedToleranceRange(900)}
                    />
                    <Form.Check
                      type="radio"
                      id="radio6"
                      name="myRadios"
                      label="1200 ft"
                      value={1200}
                      checked={selectedToleranceRange === 1200}
                      onChange={() => setSelectedToleranceRange(1200)}
                    />
                  </Form>
                </div>
              </div>
              <CustomButton
                lable={isSubmittingTolerance ? 'Setting...' : 'Set'}
                className="w-100"
                onClick={handleSetToleranceRange}
                disabled={isSubmittingTolerance}
              />
            </form>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default PatientEvvTab;

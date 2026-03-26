/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useState } from 'react';
import { Form, Table } from 'react-bootstrap';
import { LuPencil } from 'react-icons/lu';
import useSWR from 'swr';
import Pagination from '../../../components/common/Tables/Pagination';
import EditEligibilityModal from '../../../components/EditEligibilityModal';
import { getApiUrl } from '../../../config/api';
import { get } from '../../../utils/apiUtils';
import CustomButton from '../../../components/common/CustomButton';
import AddEligibilityModal from '../../../components/AddEligibilityModal';

interface EligibilityItem {
  id: string;
  date: string;
  time: string;
  diagnosis: string;
  status: string;
  category?: string;
  created_at?: string;
  eligibility_status?: string;
}

interface PaginationInfo {
  current_page: number;
  total_pages: number;
  total_items: number;
  page_size: number;
}

interface PatientEligibilityTabProps {
  patientId: string;
}

const PatientEligibilityTab: React.FC<PatientEligibilityTabProps> = ({
  patientId,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(5);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [selectedEligibility, setSelectedEligibility] = useState<any>(null);
  const [openModal, setOpenModal] = useState(false)

  // Fetch eligibility data using SWR
  const fetcher = (url: string) => {
    console.log('Fetcher called with URL:', url);
    return get(url).then((res: any) => {
      console.log('API Response received:', res);
      return res.data;
    });
  };

  // Build URL with query parameters
  const buildApiUrl = useCallback(() => {
    console.log('Building API URL with parameters:', {
      patientId,
      currentPage,
      pageSize,
      selectedCategory,
    });

    const params = new URLSearchParams({
      page: currentPage.toString(),
      page_size: pageSize.toString(),
    });

    // Add eligibility_status filter if a category is selected
    if (selectedCategory && selectedCategory !== 'All') {
      params.append('category', selectedCategory);
    }

    const url = getApiUrl(`/agency/view-eligibility/${patientId}?${params}`);
    console.log('Built API URL:', url);
    return url;
  }, [patientId, currentPage, pageSize, selectedCategory]);

  const url = buildApiUrl();

  const { data, error, isLoading, mutate } = useSWR(url, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });

  // Monitor component lifecycle
  useEffect(() => {
    console.log(
      'PatientEligibilityTab mounted or patientId changed:',
      patientId
    );

    // Test manual API call
    if (patientId) {
      const testUrl = buildApiUrl();
      console.log('Testing manual API call to:', testUrl);

      get(testUrl)
        .then(response => {
          console.log('Manual API call success:', response);
        })
        .catch(error => {
          console.error('Manual API call error:', error);
        });
    }
  }, [patientId, currentPage, pageSize, selectedCategory, buildApiUrl]);

  // Extract eligibility data from response with fallback handling
  const eligibilityData: EligibilityItem[] =
    data?.data?.eligibility || data?.eligibility || data?.data || [];

  // Extract pagination info with proper API response structure
  const paginationInfo: PaginationInfo = data?.data?.pagination;

  // Debug logging (remove in production)
  if (data && process.env.NODE_ENV === 'development') {
    console.log('Eligibility API Response:', data);
    console.log('Parsed eligibility data:', eligibilityData);
    console.log('Pagination info:', paginationInfo);
  }

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value);
    setCurrentPage(1); // Reset to first page when category changes
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when page size changes
  };

  const handleEditEligibility = (eligibilityItem: any) => {
    setSelectedEligibility(eligibilityItem);
    setShowEditModal(true);
  };

  const handleCloseModal = () => {
    setShowEditModal(false);
    setSelectedEligibility(null);
  };

  const handleModalSuccess = () => {
    // Trigger a refetch of the data using SWR's mutate
    mutate();
  };

  return (
    <>
      <div className="dashboard-title has-button">
        <h2 className="h3">Eligibility</h2>
        <CustomButton
            lable="Add Eligibility"
          onClick={() => setOpenModal(true)}
          />
      </div>

      <div className="schedul-wrapper p-0">
       
        <div className="pr-table-head pr-for-flex has-search-and-select">
          <h5>Listing</h5>

          <div className="pr-table-dropwrap d-flex align-items-center">
            <label>Categorize by:</label>
            <Form.Select
              aria-label="Default select example"
              value={selectedCategory}
              onChange={handleCategoryChange}
            >
              <option value="All">All</option>
              <option value="Medicare">Medicare</option>
              <option value="Insurance">Insurance</option>
              <option value="Medicaid">Medicaid</option>
            </Form.Select>
          </div>
        </div>

        <Table responsive>
          <thead>
            <tr>
              <th>Date</th>
              <th>Diagnosis</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={4} className="text-center">
                  Loading eligibility data...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={4} className="text-center text-danger">
                  Error loading eligibility data
                </td>
              </tr>
            ) : eligibilityData.length > 0 ? (
              eligibilityData.map((item: any) => (
                <tr key={item.id}>
                  <td>{item?.created_at}</td>
                  <td>{item?.diagnosis ? item?.diagnosis : "-"}</td>
                  <td
                    className={
                      item.eligibility_status?.toLowerCase() === 'eligible'
                        ? 'completed'
                        : 'cancel'
                    }
                  >
                    <span>{item?.eligibility_status}</span>
                  </td>
                  <td>
                    <ul className="tbl-btn-wrap d-flex gap-2 list-unstyled m-0">
                      <li className="pr-edit">
                        <button
                          type="button"
                          className="btn-link"
                          onClick={() => handleEditEligibility(item)}
                          title="Edit eligibility"
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            color: 'inherit',
                          }}
                        >
                          <LuPencil />
                        </button>
                      </li>
                    </ul>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="text-center">
                  No eligibility data found
                </td>
              </tr>
            )}
          </tbody>
        </Table>

        {/* Pagination Controls */}
        {paginationInfo?.total_items > 0 && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'end',
            }}
          >
            <Pagination
              currentPage={currentPage}
              totalPages={paginationInfo?.total_pages}
              pageSize={paginationInfo?.page_size}
              totalItems={paginationInfo?.total_items}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
              showSizeOptions={false}
            />
          </div>
        )}
      </div>

      {/* Edit Eligibility Modal */}
      <EditEligibilityModal
        show={showEditModal}
        onHide={handleCloseModal}
        eligibilityData={selectedEligibility}
        onSuccess={handleModalSuccess}
      />
      <AddEligibilityModal
        show={openModal}
        onHide={()=>setOpenModal(false)}
        onSuccess={handleModalSuccess}
        patientId={patientId}
      />
    </>
  );
};

export default PatientEligibilityTab;

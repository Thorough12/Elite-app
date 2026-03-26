/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { FaSliders } from 'react-icons/fa6';
import AddClientModal from '../../../components/AddClientModal';
import CustomButton from '../../../components/common/CustomButton';
import Pagination from '../../../components/common/Tables/Pagination';
import Table from '../../../components/common/Tables/Table';
import TableError from '../../../components/common/Tables/TableError';
import TableSkeleton from '../../../components/common/Tables/TableSkeleton';
import EnhancedAddByCodeModal from '../../../components/common/Talent/EnhancedAddByCodeModal';
import EditPatientModal from '../../../components/common/patientList/EditPatientModal';
import FilterWindow from '../../../components/common/patientList/FilterWindow';
import RenderActions from '../../../components/common/patientList/RenderActions';
import Footer from '../../../components/layouts/Footer';
import Header from '../../../components/layouts/Header';
import Sidebar from '../../../components/layouts/Sidebar';
import { usePatients } from '../../../hooks/usePatients';

// Define Patient API Response interface
interface PatientApiResponse {
  user_id?: string;
  profile_id?: string;
  profile_picture_url?: string | null;
  full_name?: string;
  role?: string;
  contact_number?: string;
  email?: string;
  address?: string;
  patient_age?: number;
  residence_status?: string;
  patient_status?: string;
  [key: string]: unknown;
}

// Define Patient interface
interface Patient {
  id: string;
  name: string;
  age: number;
  role: string;
  rate: number;
  contact: string;
  email: string;
  address: string;
  socialSecurityNo: string;
  profile_picture_url: string | null;
  user_id?: string;
  profile_id?: string;
  full_name?: string;
  patient_age?: number;
  contact_number?: string;
  residence_status?: string;
  patient_status?: string;
  [key: string]: unknown;
}

const patientColumns = [
  {
    key: 'name',
    header: 'Patient Name',
  },
  { key: 'role', header: 'Role' },
  { key: 'rate', header: 'Rate' },
  { key: 'contact', header: 'Contact No.' },
  { key: 'email', header: 'Email Address' },
  { key: 'address', header: 'Address' },
  // { key: 'socialSecurityNo', header: 'Social Security No.' },
];

const ListOfPatient: React.FC = () => {
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState<Patient | null>(null);
  const [showFilter, setShowFilter] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Filter state
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('');
  const [insurance, setInsurance] = useState('');
  const [hospitalizedStatus, setHospitalizedStatus] = useState('');
  const [patientStatus, setPatientStatus] = useState('');
  const [employmentStatus, setEmploymentStatus] = useState('');

  const handleClose = () => {
    setShowModal(false);
    setEditData(null);
  };

  // Call the updated usePatients hook with all filter parameters
  const {
    patients: rawPatients,
    pagination,
    isLoading,
    isError,
    mutate,
  } = usePatients({
    page,
    pageSize,
    search,
    city,
    state,
    country,
    insurance,
    hospitalized_status: hospitalizedStatus,
    patient_status: patientStatus,
    employment_status: employmentStatus,
  });

  // Map API response fields to match our Patient interface
  const patients = (rawPatients || []).map(
    (patient: PatientApiResponse): Patient => ({
      id: patient.user_id || patient.profile_id || '',
      name: patient.full_name || '',
      age: patient.patient_age || 0,
      role: patient.role || '',
      rate: 0, // Default since it's not in the API response
      contact: patient.contact_number || '',
      email: patient.email || '',
      address: patient.address || '',
      socialSecurityNo: '', // Default since it's not in the API response
      profile_picture_url: patient.profile_picture_url ?? '',
      ...patient,
    })
  );

  // Handle edit patient
  const handleEdit = (patient: Patient) => {
    setEditData(patient);
    setShowModal(true);
  };

  const filterOpen = () => {
    setShowFilter(true);
    document.body.classList.add('filter-window-open');
  };

  const filterClose = () => {
    setShowFilter(false);
    document.body.classList.remove('filter-window-open');
  };

  const handleOpenCodeModal = () => {
    setShowCodeModal(true);
  };

  const handleCloseCodeModal = () => {
    setShowCodeModal(false);
  };

  const handleSubmitCode = (data: any) => {
    console.log('Submitted data from code modal:', data);
    // Handle the submitted data
    handleCloseCodeModal();
  };

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-left">
              <div className="scheduling-part  table-slime">
                <div className="dashboard-title has-button">
                  <h2>List of Patients</h2>

                  <div className="title-multiple-btn">
                    <CustomButton
                      lable="Filter"
                      onClick={filterOpen}
                      Icon={FaSliders}
                    />
                    <AddClientModal mutate={mutate} />
                    <CustomButton
                      lable="Add User By Code"
                      onClick={handleOpenCodeModal}
                    />
                  </div>
                  {/* Edit Patient Modal */}
                  <EditPatientModal
                    show={showModal}
                    onHide={handleClose}
                    data={editData}
                    mutate={mutate}
                  />
                  {/* Edit Patient Modal */}
                </div>
                <div className="schedul-wrapper p-0">
                  <div className="pr-table-head pr-for-flex">
                    <h5>Listing</h5>
                  </div>
                  <div className="table-responsive">
                    {isLoading ? (
                      <TableSkeleton
                        columns={patientColumns.length + 1}
                        rows={6}
                      />
                    ) : isError ? (
                      <TableError
                        message="We couldn't load the patient data. Please try again."
                        onRetry={() => mutate()}
                        illustration="/assets/images/emp.svg"
                        height={300}
                      />
                    ) : (
                      <Table<Patient>
                        columns={patientColumns}
                        data={patients}
                        actions={row => (
                          <RenderActions
                            row={row}
                            mutate={mutate}
                            onEdit={handleEdit}
                          />
                        )}
                        className="table"
                        emptyMessage="No patients found"
                      />
                    )}
                  </div>

                  <Pagination
                    currentPage={pagination?.page || 1}
                    totalPages={pagination?.total_pages || 1}
                    pageSize={pagination?.page_size || 5}
                    totalItems={pagination?.total_items || 0}
                    onPageChange={setPage}
                    onPageSizeChange={(size: number) => {
                      setPageSize(size);
                      setPage(1);
                    }}
                  />
                </div>
              </div>
              <EnhancedAddByCodeModal
                showModal={showCodeModal}
                handleClose={handleCloseCodeModal}
                onSubmit={handleSubmitCode}
              />
              {/* Filter Window */}
              {showFilter && (
                <FilterWindow
                  onClose={filterClose}
                  initialValues={{
                    search,
                    city,
                    state,
                    country,
                    insurance,
                    hospitalized_status: hospitalizedStatus,
                    patient_status: patientStatus,
                    // employment_status: employmentStatus,
                  }}
                  onFilter={filters => {
                    // Apply filters
                    setSearch(filters.search || '');
                    setCity(filters.city || '');
                    setState(filters.state || '');
                    setCountry(filters.country || '');
                    setInsurance(filters.insurance || '');
                    setHospitalizedStatus(filters.hospitalized_status || '');
                    setPatientStatus(filters.patient_status || '');
                    // setEmploymentStatus(filters.employment_status || '');
                    filterClose();
                    mutate();
                  }}
                  onReset={() => {
                    // Reset all filters
                    setSearch('');
                    setCity('');
                    setState('');
                    setCountry('');
                    setInsurance('');
                    setHospitalizedStatus('');
                    setPatientStatus('');
                    setEmploymentStatus('');
                    filterClose();
                    mutate();
                  }}
                />
              )}
              {/* Filter Window */}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default ListOfPatient;

/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { FaSliders } from 'react-icons/fa6';
import CustomButton from '../../../components/common/CustomButton';
import Pagination from '../../../components/common/Tables/Pagination';
import Table from '../../../components/common/Tables/Table';
import TableError from '../../../components/common/Tables/TableError';
import TableSkeleton from '../../../components/common/Tables/TableSkeleton';
import RenderActions from '../../../components/common/Talent/Actions';
import { getColumns } from '../../../components/common/Talent/Columns';
import EnhancedAddByCodeModal from '../../../components/common/Talent/EnhancedAddByCodeModal';
import EnhancedAddModal from '../../../components/common/Talent/EnhancedAddModal';
import EnhancedEditModal from '../../../components/common/Talent/EnhancedEditModal';
import Footer from '../../../components/layouts/Footer';
import Header from '../../../components/layouts/Header';
import Sidebar from '../../../components/layouts/Sidebar';
import { useCaregivers } from '../../../hooks/useCaregivers';
import { ImagePath } from '../../../theme/ImagePath';

// Define our caregiver data type with index signature to satisfy TableData constraint
interface Caregiver {
  id: string;
  name: string;
  role: string;
  rating: number;
  phone: string;
  email: string;
  address: string;
  employeeId: string;
  avatarUrl: string;
  gender?: string;
  [key: string]: unknown;
}

import '../../../components/common/modal.css';
import Filter from '../../../components/common/Tables/Filter';
import FilterTalent from '../../../components/common/Talent/Filter';
import '../../../styles/stepForm.scss';

const TalentCaregiversList: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [editData, setEditData] = useState<any | null>(null);
  const [isEdit, setIsEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  // Modal filter state
  const [modalFilterValues, setModalFilterValues] = useState<any>({});
  // API filter state (contains formatted names instead of codes)
  const [apiFilterValues, setApiFilterValues] = useState<any>({});
  
  // For inline filter bar
  const [search, setSearch] = useState('');
  const [employmentStatus, setEmploymentStatus] = useState('Active');
  // category is used for role filter, default to "All"
  const [category, setCategory] = useState('All');

  // Merge inline filter bar with modal filter
  // If category (role) is changed from inline, override modal filter value
  const filterForHook = {
    ...apiFilterValues,
    employment_status: employmentStatus,
    search: search,
    role:
      category && category !== 'All'
        ? Number(category)
        : apiFilterValues.role
          ? typeof apiFilterValues.role === 'string'
            ? apiFilterValues.role !== ''
              ? Number(apiFilterValues.role)
              : undefined
            : apiFilterValues.role
          : undefined,
  };

  const {
    caregivers: rawCaregivers,
    isLoading,
    isError,
    mutate,
  } = useCaregivers({ page, pageSize, ...filterForHook });

  // Map API response to table Caregiver interface
  const caregivers: Caregiver[] = Array.isArray(rawCaregivers.users)
    ? rawCaregivers.users.map((item: any) => ({
        id: item.id,
        name: item.full_name,
        role: item.role,
        rating: item.rate,
        phone: item.phone,
        email: item.email,
        address: item.address,
        employeeId: item.employee_id,
        avatarUrl: item.profile_picture_url,
        gender: item.gender,
      }))
    : [];

  // Pagination info from API
  const pagination = rawCaregivers.pagination || {
    page: 1,
    page_size: 5,
    total_items: 0,
    total_pages: 1,
  };

  const handleOpen = () => {
    setIsEdit(false);
    setEditData(null);
    setShowModal(true);
  };
  const handleClose = () => {
    setShowModal(false);
    setEditData(null);
    setIsEdit(false);
  };

  // Handler to open modal in edit mode
  const handleEdit = (row: any) => {
    setEditData(row);
    setIsEdit(true);
    setShowModal(true);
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

  const filterOpen = () => {
    document.body.classList.add('filter-window-open');
  };

  const filterClose = () => {
    document.body.classList.remove('filter-window-open');
  };

  // Modal filter submit handler
  const handleModalFilter = (values: any, formattedValues?: any) => {
    setModalFilterValues(values);
    setApiFilterValues(formattedValues || values);
    setPage(1); // Reset to first page on filter
  };

  // Modal filter reset handler
  const handleModalReset = () => {
    setModalFilterValues({});
    setApiFilterValues({});
    setPage(1);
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
                  <h2>Staff</h2>

                  <div className="title-multiple-btn">
                    <CustomButton
                      lable="Filter"
                      onClick={filterOpen}
                      Icon={FaSliders}
                    />
                    <CustomButton lable="Add User" onClick={handleOpen} />
                    <CustomButton
                      lable="Add User By Code"
                      onClick={handleOpenCodeModal}
                    />
                  </div>
                  {/* Add/Edit Caregiver Modal with Enhanced Step UI */}
                  {isEdit ? (
                    <EnhancedEditModal
                      ImagePath={ImagePath}
                      handleClose={handleClose}
                      showModal={showModal}
                      mutate={mutate}
                      editData={editData}
                    />
                  ) : (
                    <EnhancedAddModal
                      ImagePath={ImagePath}
                      handleClose={handleClose}
                      showModal={showModal}
                      mutate={mutate}
                    />
                  )}
                  <EnhancedAddByCodeModal
                    showModal={showCodeModal}
                    handleClose={handleCloseCodeModal}
                    onSubmit={handleSubmitCode}
                  />
                </div>

                <div className="schedul-wrapper p-0">
                   <div className='for-table-scroll'>
                  <div className="pr-table-head pr-for-flex">
                    <h5>Listing</h5>
                    <Filter
                      search={search}
                      setSearch={setSearch}
                      employmentStatus={employmentStatus}
                      setEmploymentStatus={setEmploymentStatus}
                      category={category}
                      setCategory={setCategory}
                    />
                  </div>
                  </div>
                  <div className="table-responsive">
                    {isLoading ? (
                      <TableSkeleton
                        columns={getColumns().length + 1}
                        rows={6}
                      />
                    ) : isError ? (
                      <TableError
                        message="We couldn't load the caregivers list. Please try again."
                        onRetry={() => mutate()}
                        illustration="/assets/images/emp.svg"
                        height={300}
                      />
                    ) : (
                      <Table<Caregiver>
                        columns={getColumns()}
                        data={caregivers}
                        actions={row => (
                          <RenderActions
                            row={row}
                            mutate={mutate}
                            onEdit={handleEdit}
                          />
                        )}
                        className="table"
                      />
                    )}
                  </div>
                  <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.total_pages}
                    pageSize={pagination.page_size}
                    totalItems={pagination.total_items}
                    onPageChange={setPage}
                    onPageSizeChange={(size: number) => {
                      setPageSize(size);
                      setPage(1);
                    }}
                  />
                </div>
              </div>
              <FilterTalent
                filterClose={filterClose}
                onFilter={handleModalFilter}
                onReset={handleModalReset}
                initialValues={modalFilterValues}
              />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default TalentCaregiversList;

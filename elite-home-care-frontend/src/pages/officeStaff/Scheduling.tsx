/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import AddSchedule from '../../components/AddSchedule';
import EditSchedule from '../../components/EditSchedule';
import CustomButton from '../../components/common/CustomButton';
import Pagination from '../../components/common/Tables/Pagination';
import ScheduleRenderActions from '../../components/common/Tables/ScheduleRenderActions';
import Table from '../../components/common/Tables/Table';
import TableError from '../../components/common/Tables/TableError';
import TableSkeleton from '../../components/common/Tables/TableSkeleton';
import Footer from '../../components/layouts/Footer';
import Header from '../../components/layouts/Header';
import Sidebar from '../../components/layouts/Sidebar';
import { ENDPOINTS, getApiUrl } from '../../config/api';
import { useCaregivers, useMembers } from '../../hooks/useEmployees';
import { useScheduling } from '../../hooks/useScheduling';
import { patch, post } from '../../utils/apiUtils';
import { getProfilePictureBasedOnGender } from '../../components/HeaderProfile';
import { formatDate } from '../../utils/dateUtils';

interface PatientData {
  id?: string;
  name: string;
  date: string;
  time: string;
  status: string;
  isAssigned: boolean;
  [key: string]: any;
}

const defaultAvatar = '/assets/images/user_.png';

const patientColumns = [
  {
    key: 'caregiver_name',
    header: "Caregiver's Name",
    render: (value: unknown, row: any) => {
      return (
        <span className="td-name-wrap">
          <img
            src={
              row.profile_picture_url ||
              getProfilePictureBasedOnGender(row?.caregiver_gender || '')
            }
            alt="avatar"
            onError={e => {
              const target = e.target as HTMLImageElement;
              if (target.src !== window.location.origin + defaultAvatar) {
                target.src = defaultAvatar;
              }
            }}
          />
          {String(row.full_name || value || '')}
        </span>
      );
    },
  },
  {
    key: 'start_date',
    header: 'Service Start Date',
    render: (value: unknown) => formatDate(String(value || '')),
  },
  {
    key: 'end_date',
    header: 'Service End Date',
    render: (value: unknown) => formatDate(String(value || '')),
  },
  { key: 'schedule_days', header: 'Service Days' },
  { key: 'status', header: 'Status' },
];

const Scheduling: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(
    null
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const {
    schedules,
    pagination,
    isLoading: schedulesLoading,
    isError,
    mutate,
  } = useScheduling({
    page,
    pageSize,
  });

  const { data: caregivers, isLoading: caregiversLoading } = useCaregivers();
  const { data: members, isLoading: membersLoading } = useMembers();

  // Combine loading states
  const isLoading = schedulesLoading || caregiversLoading || membersLoading;

  const assignOptions = Array.isArray(caregivers)
    ? caregivers.map((caregiver: any) => {
        return {
          id: caregiver.id,
          name: caregiver.name || caregiver.full_name || 'Unknown Caregiver',
        };
      })
    : [];

  const memberOptions = Array.isArray(members)
    ? members.map((member: any) => {
        // Make sure to handle both property naming conventions
        return {
          id: member.id,
          name: member.client_name || member.name || 'Unknown Client',
        };
      })
    : [];

  // Action handlers
  const handleOpen = () => setShowModal(true);
  const handleClose = () => setShowModal(false);

  const handleEditOpen = (schedule: PatientData) => {
    if (!schedule.id) return;

    // Log the schedule details to help with debugging
    console.log('Opening edit modal for schedule:', schedule);
    console.log('Schedule ID:', schedule.id);

    // Extract caregiver_id and client_id if available
    if (schedule.caregiver_id) {
      console.log('Caregiver ID:', schedule.caregiver_id);
    }

    if (schedule.client_id || schedule.member_id) {
      console.log(
        'Client/Member ID:',
        schedule.client_id || schedule.member_id
      );
    }

    setSelectedScheduleId(schedule.id);
    setShowEditModal(true);
  };

  const handleEditClose = () => {
    setShowEditModal(false);
    setSelectedScheduleId(null);
  };

  const handleDelete = async (row: PatientData) => {
    // This now acts as a callback only
    // The actual deletion happens in the ScheduleRenderActions component
    console.log('Schedule deleted:', row.id);
    // We don't need to mutate here as it's already called in the ScheduleRenderActions component
  };

  // Render action buttons for table rows
  const RenderActions = ({ row, ...props }: any) => (
    <ScheduleRenderActions
      row={row}
      mutate={mutate}
      onEdit={() => handleEditOpen(row)}
      onDelete={handleDelete}
      {...props}
    />
  );

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-left">
              <div className="scheduling-part table-slime">
                <div className="dashboard-title has-button">
                  <h2>Scheduling</h2>
                  <CustomButton lable="Add Schedule" onClick={handleOpen} />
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
                        message="We couldn't load the schedules. Please try again."
                        onRetry={() => mutate()}
                        illustration="/assets/images/emp.svg"
                        height={300}
                      />
                    ) : (
                      <Table<PatientData>
                        columns={patientColumns}
                        data={schedules}
                        actions={row => <RenderActions row={row} />}
                        className="table"
                      />
                    )}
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
                <AddSchedule
                  assignOptions={assignOptions}
                  memberOptions={memberOptions}
                  handleClose={handleClose}
                  showModal={showModal}
                  onSubmit={async data => {
                    console.log(data, 'Schedule Data');
                    const url = getApiUrl(ENDPOINTS.AGENCY.SCHEDULE.ADD);
                    await post(url, data);
                    mutate();
                  }}
                />
                <EditSchedule
                  assignOptions={assignOptions}
                  memberOptions={memberOptions}
                  handleClose={handleEditClose}
                  showModal={showEditModal}
                  scheduleId={selectedScheduleId}
                  onSubmit={async (data, id) => {
                    const url = getApiUrl(
                      `${ENDPOINTS.AGENCY.SCHEDULE.EDIT}/${id}`
                    );
                    console.log(data, 'Edited Schedule Data');
                    console.log(id, 'Edited Schedule Data ID');
                    await patch(url, data);
                    mutate();
                  }}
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

export default Scheduling;

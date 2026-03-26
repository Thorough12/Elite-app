/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import Schedul from './SchedulDash';
import EditSchedule from './EditSchedule';
import { useCaregivers, useMembers } from '../hooks/useEmployees';
import { ENDPOINTS, getApiUrl } from '../config/api';
import { patch } from '../utils/apiUtils';
import { formatDate } from '../utils/dateUtils';

const patientColumns = [
  { key: 'client_name', label: 'Patients Name' },
  { key: 'caregiver_name', label: 'Assigned Caregiver' },
  { key: 'start_date', label: 'Service Start Date' },
  { key: 'end_date', label: 'Service End Date' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions' }
];

function DashboardSchedul({ schedule, mutate }: any) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(null);
  const { data: caregivers, isLoading: caregiversLoading } = useCaregivers();
  const { data: members, isLoading: membersLoading } = useMembers();
  const isLoading = caregiversLoading || membersLoading;

  const formattedSchedule = Array.isArray(schedule)
    ? schedule.map((item: any) => ({
        ...item,
        start_date: formatDate(item.start_date || ''),
        end_date: formatDate(item.end_date || ''),
      }))
    : [];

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

  const handleEditClose = () => {
    setShowEditModal(false);
    setSelectedScheduleId(null);
  };

  const handleEditOpen = (schedule: any) => {
    console.log("Edit clicked for:", schedule);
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

  return (<>
    <Schedul data={formattedSchedule} columns={patientColumns} onEdit={handleEditOpen} loading={isLoading} />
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
    /></>);
}

export default DashboardSchedul;

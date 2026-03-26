/* eslint-disable @typescript-eslint/no-explicit-any */
import Schedul from './SchedulDashOffice';

const patientColumns = [
  { key: 'task_name', label: 'Task Name' },
  { key: 'status', label: 'Status' },
  { key: 'description', label: 'Job Description' },
  { key: 'note', label: 'Notes' },
];

function DashboardSchedul({ task }: any) {
  return <Schedul data={task} columns={patientColumns} />;
}

export default DashboardSchedul;

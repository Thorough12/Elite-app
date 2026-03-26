/* eslint-disable @typescript-eslint/no-explicit-any */
import useAuthStore from '../stores/useAuthStore';
import { ImagePath } from '../theme/ImagePath';
import DashboardNumberCard from './common/DashboardNumberCard';

function DashboardCard({
  patient_count,
  caregiver_count,
  emergency_count,
  total_shift,
  employee_count,
}: any) {
  const user = useAuthStore(state => state.user);
  const role = user?.role?.toLocaleLowerCase();
  console.log(role, 'role in dashboard card');
  const cardsData = [
    {
      title: 'Patients',
      count: patient_count,
      imageSrc: ImagePath.user_v,
      path: role === 'agency' ? '/agency/patient/list-patient' : ""
    },
    {
      title: 'Caregivers',
      count: caregiver_count,
      imageSrc: ImagePath.dbIcon3,
      path: role === 'agency' ? '/agency/talent/members' : ""
    },
    {
      title: 'Emergency',
      count: emergency_count,
      // description: 'Since last week',
      imageSrc: ImagePath.dbIcon2,
      path: role === 'agency' ? '/talent/scheduling' : ""
    },
    {
      title: role === 'agency' ? 'Employees' : 'Current Shift',
      count: role === 'agency' ? employee_count : total_shift,
      imageSrc: ImagePath.dbIcon1,
      path: role === 'agency' ? '/agency/talent/members' : ""
    },
  ];
  return (
    <div className="dashbord-card-row">
      <div className="row">
        {cardsData.map((card, index) => (
          <div className="col-lg-3 col-md-6" key={index}>
            <DashboardNumberCard {...card} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default DashboardCard;

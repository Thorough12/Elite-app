import { ImagePath } from '../theme/ImagePath';
import DashboardNumberCard from './common/DashboardNumberCard';

interface Payroll {
  assigned_hours: number;
  total_hours: number;
  gross_pay: number;
  status: string;
}

interface PayrollViewCardProps {
  payroll: Payroll;
}

function PayrollViewCard({ payroll }: PayrollViewCardProps) {
  if (!payroll) return null;
  const cardsData = [
    {
      title: 'Total Service hours',
      count: `${payroll.assigned_hours} hrs`,
      imageSrc: ImagePath.clock1,
    },
    {
      title: 'Total Hours Worked',
      count: `${payroll.total_hours} hrs`,
      imageSrc: ImagePath.clock1,
    },
    {
      title: 'Total Pay',
      count: `$${payroll.gross_pay}`,
      imageSrc: ImagePath.wages,
    },
    {
      title: 'Payment Status',
      count: payroll.status,
      imageSrc: ImagePath.dbIcon4,
    },
  ];
  return (
    <div className="dashbord-card-row mt-3">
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

export default PayrollViewCard;

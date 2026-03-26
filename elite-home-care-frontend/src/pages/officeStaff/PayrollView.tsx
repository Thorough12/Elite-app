import { useParams } from 'react-router-dom';
import useSWR from 'swr';
import BackButton from '../../components/common/BackButton';
import Footer from '../../components/layouts/Footer';
import Header from '../../components/layouts/Header';
import Sidebar from '../../components/layouts/Sidebar';
import PayrollViewCard from '../../components/PayrollViewCard';
import WeeklyClockView from '../../components/WeeklyClockView';
import { getApiUrl } from '../../config/api';
import { get } from '../../utils/apiUtils';

export default function PayrollView() {
  const { id } = useParams();
  const fetcher = async (id: string) => {
    const url = getApiUrl(`/agency/payroll/${id}`);
    const res = await get(url);
    return res;
  };
  const { data } = useSWR(id, fetcher);

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <BackButton />
            <div className="appointment-sec">
              <div className="dashboard-title">
                <h2>
                  {data?.data?.data?.payroll?.caregiver}{' '}
                  <span>{data?.data?.data?.payroll?.role}</span>
                </h2>
              </div>
              <PayrollViewCard payroll={data?.data?.data?.payroll} />
              <div className="weekly-wrap">
                <WeeklyClockView
                  attendance={data?.data?.data?.attendance}
                  start={data?.data?.data?.payroll?.period_start}
                  end={data?.data?.data?.payroll?.period_end}
                />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}

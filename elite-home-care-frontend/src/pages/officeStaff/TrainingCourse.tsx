import Header from "../../components/layouts/Header";
import Sidebar from "../../components/layouts/Sidebar";
import Footer from "../../components/layouts/Footer";
import TrainingCourseTable from "../../components/TrainingCourseTable";




const TrainingCourse: React.FC = () => {


  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-left">
              <div className="scheduling-part">
                <div className="dashboard-title">
                  <h2>Training Course</h2>

                </div>
                <TrainingCourseTable />

              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default TrainingCourse;

import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AuthRoute from '../components/common/AuthRoute';
import ProtectedRoute from '../components/common/ProtectedRoute';
import ElitUniversityDetails from '../pages/agency/elitUniversity/details/Details';

const Loader = lazy(() => import('../components/common/Loader'));

// Auth pages
const Login = lazy(() => import('../pages/auth/Login'));
const Registration = lazy(() => import('../pages/auth/Registration'));
const VerificationCode = lazy(() => import('../pages/auth/VerificationCode'));
const ForgotPassword = lazy(() => import('../pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('../pages/auth/ResetPassword'));

// Testing pages

// Office Staff pages
const Dashboard = lazy(() => import('../pages/officeStaff/Dashboard'));
const CaregiversList = lazy(
  () => import('../pages/officeStaff/CaregiversList')
);
const PatientsList = lazy(() => import('../pages/officeStaff/PatientsList'));
const Scheduling = lazy(() => import('../pages/officeStaff/Scheduling'));
const TrainingCourse = lazy(
  () => import('../pages/officeStaff/TrainingCourse')
);
const Payroll = lazy(() => import('../pages/officeStaff/Payroll'));
const PayrollView = lazy(() => import('../pages/officeStaff/PayrollView'));
const Settings = lazy(() => import('../pages/officeStaff/Settings'));
const Management = lazy(() => import('../pages/officeStaff/Management'));
const Notification = lazy(() => import('../pages/officeStaff/Notification'));
const Profile = lazy(() => import('../pages/officeStaff/Profile'));
const ManagementBox = lazy(() => import('../pages/officeStaff/ManagementBox'));
const Message = lazy(() => import('../pages/officeStaff/Message'));
const JobList = lazy(()=> import("../pages/nurse/JobsList"))
// const Help = lazy(() => import('../pages/officeStaff/Help'));

const Tasks = lazy(() => import('../pages/Tasks'));

// Agency pages
const ElitUniversity = lazy(
  () => import('../pages/agency/elitUniversity/ElitUniversity')
);
const ListOfPatient = lazy(
  () => import('../pages/agency/patientManagement/ListOfPatient')
);
const PatientManagement = lazy(
  () => import('../pages/agency/patientManagement/patientDetails')
);
const ComplainceManagement = lazy(
  () => import('../pages/agency/ComplainceManagement')
);
const TalentCaregiversList = lazy(
  () => import('../pages/agency/talentManagement/talentCaregiversList')
);
const Caregivers = lazy(
  () => import('../pages/agency/talentManagement/caregivers')
);
const WorkFlow = lazy(
  () => import('../pages/agency/talentManagement/workFlows')
);
const TalentEmployeeList = lazy(
  () => import('../pages/agency/talentManagement/employeeList')
);

const TimeAttendance = lazy(
  () => import('../pages/agency/talentManagement/timeAttendance/timeAttendance')
);

const TimeAttendanceDetails = lazy(
  () => import('../pages/agency/talentManagement/timeAttendance/details')
);

const Checklist = lazy(
  () => import('../pages/agency/talentManagement/Checklist')
);
const JobListing = lazy(
  () => import('../pages/agency/talentManagement/job/JobListing')
);
const JobDetails = lazy(
  () => import('../pages/agency/talentManagement/job/[id]/page')
);
const TalentEVV = lazy(
  () => import('../pages/agency/talentManagement/evv/evvList')
);

const PatientDetailsEVVviDetails = lazy(
  () => import('../pages/agency/patientManagement/evv/[id]/viDetails')
);

const TalentDetails = lazy(
  () => import('../pages/agency/talentManagement/evv/details/page')
);

const ReviewList = lazy(
  () => import('../pages/agency/talentManagement/reviews/reviewList')
);

const ReviewDetails = lazy(
  () => import('../pages/agency/talentManagement/reviews/[id]/page')
);

const AgencyReport = lazy(() => import('../pages/agency/report'));
const Overview = lazy(() => import('../pages/Overview'));
const Test = lazy(() => import('../pages/Test'));

export default function Router() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        {' '}
        {/* Public Routes - No Auth Required */}
        <Route path="/" element={<Navigate to="/auth/login" replace />} />
        <Route path="/auth">
          <Route
            path="login"
            element={
              <AuthRoute>
                <Login />
              </AuthRoute>
            }
          />
          <Route
            path="registration"
            element={
              <AuthRoute>
                <Registration />
              </AuthRoute>
            }
          />

          <Route
            path="verify-code"
            element={
              <AuthRoute>
                <VerificationCode />
              </AuthRoute>
            }
          />
          <Route
            path="forgot-password"
            element={
              <AuthRoute>
                <ForgotPassword />
              </AuthRoute>
            }
          />
          <Route
            path="reset-password"
            element={
              <AuthRoute>
                <ResetPassword />
              </AuthRoute>
            }
          />
        </Route>
        <Route path="/users">
          <Route
            path="profile"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <Profile />
              </ProtectedRoute>
            }
          />
        </Route>
        {/* Office Staff Routes - Protected */}
        <Route path="/officestaff">
          <Route
            path="dashboard"
            element={
              <ProtectedRoute allowedRoles={['nurse', 'scheduler']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="caregiversList"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <CaregiversList />
              </ProtectedRoute>
            }
          />
          <Route
            path="patientsList"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <PatientsList />
              </ProtectedRoute>
            }
          />
          <Route
            path="scheduling"
            element={
              <ProtectedRoute allowedRoles={['agency', 'scheduler']}>
                <Scheduling />
              </ProtectedRoute>
            }
          />

          <Route
            path="trainingCourse"
            element={
              <ProtectedRoute allowedRoles={['agency']}>
                <TrainingCourse />
              </ProtectedRoute>
            }
          />
          <Route
            path="notification"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <Notification />
              </ProtectedRoute>
            }
          />
          <Route
            path="message"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <Message />
              </ProtectedRoute>
            }
          />
          <Route
            path="settings"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="management"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <Management />
              </ProtectedRoute>
            }
          />
          {/* <Route
            path="help"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <Help />
              </ProtectedRoute>
            }
          /> */}
        </Route>
        {/* Agency Routes - Protected */}
        <Route path="/agency">
          <Route
            path="dashboard"
            element={
              <ProtectedRoute allowedRoles={['agency']}>
                <Overview />
              </ProtectedRoute>
            }
          />
          <Route
            path="elit-university"
            element={
              <ProtectedRoute allowedRoles={['agency']}>
                <ElitUniversity />
              </ProtectedRoute>
            }
          />
          <Route
            path="elit-university/:id"
            element={
              <ProtectedRoute allowedRoles={['agency']}>
                <ElitUniversityDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="patient/list-patient"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <ListOfPatient />
              </ProtectedRoute>
            }
          />
          <Route
            path="patient-details"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <PatientManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="profile"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="notification"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <Notification />
              </ProtectedRoute>
            }
          />
          <Route
            path="settings"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <Settings />
              </ProtectedRoute>
            }
          />{' '}
          <Route
            path="report"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <AgencyReport />
              </ProtectedRoute>
            }
          />
          {/* Talent Management Routes */}
          <Route
            path="talent/members"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <TalentCaregiversList />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/member-details/:id"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <Caregivers />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/employee"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <TalentEmployeeList />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/work-flow"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <WorkFlow />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/payroll"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <Payroll />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/payroll/:id"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <PayrollView />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/evv"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <TalentEVV />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/evv/:id"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <TalentDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/evv/:uid/track/:aid"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <PatientDetailsEVVviDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/time-attendance"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <TimeAttendance />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/time-attendance/:id"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <TimeAttendanceDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/checklist"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <Checklist />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/job"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <JobListing />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/job/:id"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <JobDetails mode="editor"/>
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/review"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <ReviewList />
              </ProtectedRoute>
            }
          />
          <Route
            path="talent/review/:id"
            element={
              <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
                <ReviewDetails />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route
          path="message"
          element={
            <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
              <Message />
            </ProtectedRoute>
          }
        />
        <Route
          path="talent/scheduling"
          element={
            <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
              <Scheduling />
            </ProtectedRoute>
          }
        />
        <Route
          path="complaince-management"
          element={
            <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
              <ComplainceManagement />
            </ProtectedRoute>
          }
        />{' '}
        <Route
          path="complainceManagement"
          element={
            <ProtectedRoute allowedRoles={['nurse']}>
              <ManagementBox />
            </ProtectedRoute>
          }
        />{' '}
        <Route
          path="complainceManagement/:id"
          element={
            <ProtectedRoute allowedRoles={['agency', 'nurse', 'scheduler']}>
              <ManagementBox />
            </ProtectedRoute>
          }
        />
        <Route
          path="tasks"
          element={
            <ProtectedRoute allowedRoles={['nurse', 'scheduler']}>
              <Tasks />
            </ProtectedRoute>
          }
        />
        <Route
          path="job-list"
          element={
            <ProtectedRoute allowedRoles={['nurse', 'scheduler']}>
              <JobList />
            </ProtectedRoute>
          }
        />
        <Route
          path="job-list/:id"
          element={
            <ProtectedRoute allowedRoles={['nurse', 'scheduler']}>
              <JobDetails mode="viewer"/>
            </ProtectedRoute>
          }
        />
        {/* Test Routes */}
        <Route path="/test" element={<Test />} />
        {/* 404 - Not Found */}
        <Route path="*" element={<Navigate to="/auth/login" replace />} />
      </Routes>
    </Suspense>
  );
}

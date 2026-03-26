import React from "react";
import Header from "../../components/layouts/Header";
import Sidebar from "../../components/layouts/Sidebar";
import Footer from "../../components/layouts/Footer";
import Schedul, { Patient } from "../../components/Schedul";
import AddCaregiverModal from "../../components/AddCaregiverModal";

const patientColumns = [
  { key: "name", label: "Caregivers Name" },
  { key: "caregiver", label: "Role" },
  { key: "rate", label: "Rate" },
  { key: "contact", label: "Contact No." },
  { key: "email", label: "Email Address" },
  { key: "address", label: "Address" },
  { key: "security", label: "Social Security No." },
];

const patientData: Patient[] = [
  {
    name: "Gretchen Dorwart",
    caregiver: "Nurse",
    rate: "4.6",
    contact: "8542153569",
    email: "Kianna@00",
    address: "446 East 86th Street, 2EF, New York, NY, 10028",
    security: "5214845",
  },
  {
    name: "Gretchen Dorwart",
    caregiver: "Nurse",
    rate: "4.6",
    contact: "8542153569",
    email: "Kianna@00",
    address: "446 East 86th Street, 2EF, New York, NY, 10028",
    security: "5214845",
  },
  {
    name: "Gretchen Dorwart",
    caregiver: "Nurse",
    rate: "4.6",
    contact: "8542153569",
    email: "Kianna@00",
    address: "446 East 86th Street, 2EF, New York, NY, 10028",
    security: "5214845",
  },
  {
    name: "Gretchen Dorwart",
    caregiver: "Nurse",
    rate: "4.6",
    contact: "8542153569",
    email: "Kianna@00",
    address: "446 East 86th Street, 2EF, New York, NY, 10028",
    security: "5214845",
  },
  {
    name: "Gretchen Dorwart",
    caregiver: "Nurse",
    rate: "4.6",
    contact: "8542153569",
    email: "Kianna@00",
    address: "446 East 86th Street, 2EF, New York, NY, 10028",
    security: "5214845",
  },
  {
    name: "Gretchen Dorwart",
    caregiver: "Nurse",
    rate: "4.6",
    contact: "8542153569",
    email: "Kianna@00",
    address: "446 East 86th Street, 2EF, New York, NY, 10028",
    security: "5214845",
  },
  {
    name: "Gretchen Dorwart",
    caregiver: "Nurse",
    rate: "4.6",
    contact: "8542153569",
    email: "Kianna@00",
    address: "446 East 86th Street, 2EF, New York, NY, 10028",
    security: "5214845",
  },
  {
    name: "Gretchen Dorwart",
    caregiver: "Nurse",
    rate: "4.6",
    contact: "8542153569",
    email: "Kianna@00",
    address: "446 East 86th Street, 2EF, New York, NY, 10028",
    security: "5214845",
  },
  {
    name: "Gretchen Dorwart",
    caregiver: "Nurse",
    rate: "4.6",
    contact: "8542153569",
    email: "Kianna@00",
    address: "446 East 86th Street, 2EF, New York, NY, 10028",
    security: "5214845",
  },
  {
    name: "Gretchen Dorwart",
    caregiver: "Nurse",
    rate: "4.6",
    contact: "8542153569",
    email: "Kianna@00",
    address: "446 East 86th Street, 2EF, New York, NY, 10028",
    security: "5214845",
  },
];

const CaregiversList: React.FC = () => {
  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-left">
              <div className="scheduling-part">
                <div className="dashboard-title has-button">
                  <h2>List of Members</h2>

                  <AddCaregiverModal />
                </div>
                <Schedul
                  data={patientData}
                  columns={patientColumns}
                  onEdit={(patient) => console.log("Edit clicked", patient)}
                  onView={(patient) => console.log("View clicked", patient)}
                  onDelete={(patient) => console.log("Delete clicked", patient)}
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

export default CaregiversList;

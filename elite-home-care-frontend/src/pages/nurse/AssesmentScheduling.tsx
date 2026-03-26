/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState } from "react";

import Header from "../../components/layouts/Header";
import Sidebar from "../../components/layouts/Sidebar";
import Footer from "../../components/layouts/Footer";
 
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';

import InputField from "../../components/common/InputField";
import CustomButton from "../../components/common/CustomButton"; 
import Schedul, { Patient } from "../../components/Schedul";
import { Modal } from "react-bootstrap";
import InputDropdown from "../../components/common/InputDropdown";
import DatePicker from "react-datepicker";

const caregiversColumns = [
  { key: "name", label: "Caregiver's Name" },
  { key: "date", label: "Service Date" },
  { key: "time", label: "Service Time" },
  { key: "assessment", label: "Type of assessment" },
  { key: "status", label: "Status" },
];

const caregiversData: Patient[] = [
  {
    name: "Gretchen Dorwart",
    date: "8th Jan, 2025",
    time: "02:00 pm",
    assessment: "Annual Competency Evaluation",
    status: "Completd",
    isAssigned: false,

  },
  {
    name: "Gretchen Dorwart",
    date: "8th Jan, 2025",
    time: "02:00 pm",
    assessment: "Annual Competency Evaluation",
    status: "On Going",
    isAssigned: true,
  },
  {
    name: "Gretchen Dorwart",
    date: "8th Jan, 2025",
    time: "02:00 pm",
    assessment: "Annual Competency Evaluation",
    status: "On Going",
    isAssigned: false,

  },
  {

    name: "Gretchen Dorwart",
    date: "8th Jan, 2025",
    time: "02:00 pm",
    assessment: "Annual Competency Evaluation",
    status: "Completd",
    isAssigned: true,
  },
  {
    name: "Gretchen Dorwart",
    date: "8th Jan, 2025",
    time: "02:00 pm",
    assessment: "Annual Competency Evaluation",
    status: "Pending",
    isAssigned: false,

  },
  {

    name: "Gretchen Dorwart",
    date: "8th Jan, 2025",
    time: "02:00 pm",
    assessment: "Annual Competency Evaluation",
    status: "On Going",
    isAssigned: true,
  },

];
 
const patientColumns = [
    { key: "name", label: "Caregivers Name" },
    { key: "contact", label: "Contact No." },
    { key: "address", label: "Address" },
    { key: "emergencyName", label: "Emergency contact name" },
    { key: "emergencyNo", label: "Emergency contact No." },
    { key: "date", label: "Appointment date" },
    { key: "time", label: "Appointment time" },
    { key: "assessment", label: "Type of assessment" },
    { key: "patientLink", label: "Patient’s EMR Link" }, 
    { key: "status", label: "Status" },
];

const patientData: Patient[] = [
    {
      name: "Gretchen Dorwart",
      contact: "8542153569",
      address: "446 East 86th Street, 2EF, New York, NY, 10028",
      emergencyName: "Emery Gouse",
      emergencyNo: "8542153569",
      date: "8th Jan, 2025",
      time: "02:00 pm",
      assessment: "Fall Risk Assessment",
      patientLink: "View EMR",
      status: "Completed",
      isAssigned: false,
    },
    {
      name: "Emery Gouse",
      contact: "8542153569",
      address: "446 East 86th Street, 2EF, New York, NY, 10028",
      emergencyName: "Emerson Vaccaro",
      emergencyNo: "8542153569",
      date: "8th Jan, 2025",
      time: "02:00 pm",
      assessment: "Fall Risk Assessment",
      patientLink: "View EMR",
      status: "On Going",
      isAssigned: false,
    },
    {
      name: "Ann Dias",
      contact: "8542153569",
      address: "446 East 86th Street, 2EF, New York, NY, 10028",
      emergencyName: "Emery Gouse",
      emergencyNo: "8542153569",
      date: "8th Jan, 2025",
      time: "02:00 pm",
      assessment: "Fall Risk Assessment",
      patientLink: "View EMR",
      status: "On Going",
      isAssigned: false,
    },
    {
      name: "Adison Aminoff",
      contact: "8542153569",
      address: "446 East 86th Street, 2EF, New York, NY, 10028",
      emergencyName: "Adison Aminoff",
      emergencyNo: "8542153569",
      date: "8th Jan, 2025",
      time: "02:00 pm",
      assessment: "Fall Risk Assessment",
      patientLink: "View EMR",
      status: "Completed",
      isAssigned: false,
    },
    {
      name: "Emerson Vaccaro",
      contact: "8542153569",
      address: "446 East 86th Street, 2EF, New York, NY, 10028",
      emergencyName: "Ann Dias",
      emergencyNo: "8542153569",
      date: "8th Jan, 2025",
      time: "02:00 pm",
      assessment: "Fall Risk Assessment",
      patientLink: "View EMR",
      status: "Completed",
      isAssigned: false,
    },
    {
      name: "Emerson Vaccaro",
      contact: "8542153569",
      address: "446 East 86th Street, 2EF, New York, NY, 10028",
      emergencyName: "Ann Dias",
      emergencyNo: "8542153569",
      date: "8th Jan, 2025",
      time: "02:00 pm",
      assessment: "Fall Risk Assessment",
      patientLink: "View EMR",
      status: "Completed",
      isAssigned: false,
    },
    {
      name: "Emerson Vaccaro",
      contact: "8542153569",
      address: "446 East 86th Street, 2EF, New York, NY, 10028",
      emergencyName: "Ann Dias",
      emergencyNo: "8542153569",
      date: "8th Jan, 2025",
      time: "02:00 pm",
      assessment: "Fall Risk Assessment",
      patientLink: "View EMR",
      status: "Completed",
      isAssigned: false,
    },
];
  


const assignOptions = [
  { id: 1, name: "Option 1" },
  { id: 2, name: "Option 2" },
  { id: 3, name: "Option 3" },
];

const AssesmentScheduling: React.FC = () => {
    const [showModal, setShowModal] = useState(false);
    const [showModal2, setShowModal2] = useState(false);
    const handleOpen = () => setShowModal(true);
    const handleClose = () => setShowModal(false);
    const handleOpen2 = () => setShowModal2(true);
    const handleClose2 = () => setShowModal2(false);

    const [startDate, setStartDate] = useState<Date | null>(new Date()); 

    return (
        <div className="wrapper">
            <Sidebar />
            <div className="main">
                <Header />
                <main className="content">
                    <div className="container-fluid">
                        <div className="dashboard-title">
                            <h1 className="h3">Assesment Scheduling</h1>
                        </div>
                        <div className="com-management-tab ss-tab-style">
                            <div className="ss-btn-abslt-right">
                                <button className='button'>Assign</button> 
                            </div>

                            <Tabs
                                defaultActiveKey="patients"
                                id="uncontrolled-tab-example"
                                variant="pills"
                            >
                                <Tab eventKey="patients" title="Caregivers">
                                    <div className="scheduling-part"> 
                                        <Schedul
                                        data={caregiversData}
                                        columns={caregiversColumns} 
                                        onView={(patient) => console.log("View clicked", patient)} 
                                        onAssign={(_patient) => handleOpen()} // optional
                                        onReassign={(patient) => console.log("Reassign clicked", patient)} // optional 
                                        /> 
                                    </div> 
                                </Tab>
                                
                                <Tab eventKey="caregivers" title="Patients">
                                    <div className="scheduling-part"> 
                                        <Schedul
                                        data={patientData}
                                        columns={patientColumns} 
                                        onView={(patient) => console.log("View clicked", patient)} 
                                        onAssign={(_patient) => handleOpen2()} // optional
                                        onReassign={(patient) => console.log("Reassign clicked", patient)} // optional 
                                        /> 
                                    </div> 
                                </Tab>
                            </Tabs>
                        </div>
                    </div>
                   
                    <Modal show={showModal} onHide={handleClose} centered>
                        <Modal.Header closeButton>
                            <h3>Assign Caregiver</h3>
                        </Modal.Header>
                        <Modal.Body>
                            <div className='modal-row modal-form-wrap'> 
                            <form action="">
                                    <div className='row'>
                                        <div className='col-md-12'>
                                            <InputDropdown
                                                label="Assign to"
                                                options={assignOptions}
                                                className='form-select no-icon'
                                                defaultPlaceholder="Select Caregiver"
                                                onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
                                                    console.log("first", event.target.value);
                                                }} 
                                            />
                                        </div>
                                        <div className="col-lg-6 form-group"> 
                                            <label>Schedule Date</label>
                                            <DatePicker
                                                selected={startDate}
                                                wrapperClassName="ss-date-picker"
                                                className="left-calendar-icon"
                                                onChange={(date: Date | null) => setStartDate(date)}
                                            /> 
                                        </div>  
                                        <div className='col-md-6'>
                                            <InputField type="time" placeholder="Enter address" value="" id="address" name="address" label="Schedule Time" className="form-control no-icon" />
                                        </div> 
                                        <div className='col-md-12'>
                                            <InputDropdown
                                                label="Type of Assesment "
                                                options={assignOptions}
                                                className='form-select no-icon'
                                                defaultPlaceholder="Select Assesment"
                                                onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
                                                    console.log("first", event.target.value);
                                                }} 
                                            />
                                        </div>
                                    </div> 
                                    <CustomButton lable="Assign" className='w-100' /> 
                                </form> 
                            </div> 
                        </Modal.Body> 
                    </Modal>

                    <Modal show={showModal2} onHide={handleClose2} centered>
                        <Modal.Header closeButton>
                            <h3>Assign Patient</h3>
                        </Modal.Header>
                        <Modal.Body>
                            <div className='modal-row modal-form-wrap'> 
                            <form action="">
                                    <div className='row'>
                                        <div className='col-md-12'>
                                            <InputDropdown
                                                label="Assign to"
                                                options={assignOptions}
                                                className='form-select no-icon'
                                                defaultPlaceholder="Select Patient"
                                                onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
                                                    console.log("first", event.target.value);
                                                }} 
                                            />
                                        </div>
                                        <div className="col-lg-6 form-group"> 
                                            <label>Schedule Date</label>
                                            <DatePicker
                                                selected={startDate}
                                                wrapperClassName="ss-date-picker"
                                                className="left-calendar-icon"
                                                onChange={(date: Date | null) => setStartDate(date)}
                                            /> 
                                        </div>  
                                        <div className='col-md-6'>
                                            <InputField type="time" placeholder="Enter address" value="" id="address" name="address" label="Schedule Time" className="form-control no-icon" />
                                        </div> 
                                        <div className='col-md-12'>
                                            <InputDropdown
                                                label="Type of Assesment "
                                                options={assignOptions}
                                                className='form-select no-icon'
                                                defaultPlaceholder="Select Assesment"
                                                onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
                                                    console.log("first", event.target.value);
                                                }} 
                                            />
                                        </div>
                                    </div> 
                                    <CustomButton lable="Assign" className='w-100' /> 
                                </form> 
                            </div> 
                        </Modal.Body> 
                    </Modal>
                </main>
                <Footer />
            </div>
        </div>
    );
};

export default AssesmentScheduling;
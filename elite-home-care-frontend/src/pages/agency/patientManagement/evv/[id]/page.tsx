/* eslint-disable no-irregular-whitespace */
import Header from "../../../../../components/layouts/Header";
import Sidebar from "../../../../../components/layouts/Sidebar";
import Footer from "../../../../../components/layouts/Footer"; 
import DownloadBtn from "../../../../../components/common/downloadBtn"; 
import CustomButton from "../../../../../components/common/CustomButton";
import InputField from "../../../../../components/common/InputField";
import InputDropdown from "../../../../../components/common/InputDropdown";

import { Tab, Nav } from 'react-bootstrap';
import Modal from 'react-bootstrap/Modal';
import Table from 'react-bootstrap/Table';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';

import { ImagePath } from "../../../../../theme/ImagePath";

import { useState } from "react";

import { FaCircleUser } from "react-icons/fa6"; 
import { FaFilePdf } from "react-icons/fa"; 
import { FiEye } from "react-icons/fi";
import { LuPencil } from "react-icons/lu";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import { Link } from "react-router-dom";
import BackButton from "../../../../../components/common/BackButton";
import WeeklyClockView from "../../../../../components/WeeklyClockView";



const PatientDetailsEVV: React.FC = () => {
    const [modalShow, setModalShow] = useState(false);
    const [modalShow2, setModalShow2] = useState(false);
    const [startDate, setStartDate] = useState<Date | null>(new Date());

    return (
        <div className="wrapper">
            <Sidebar />
            <div className="main">
                <Header />
                <main className="content">
                    <div className="container-fluid"> 
                        <BackButton/>

                        <div className="common-tab-wrap">
                            
                            <div className="common-tab-header">
                                <div className="common-tab-user">
                                    <FaCircleUser className="common-tab-user-icon" />
                                    <div className="common-tab-user-dtls">
                                        <h3>Gretchen Dorwart <span className="usr-status">Hospitalized</span></h3> 
                                    </div>
                                </div>

                                <ul className="common-tab-contact">
                                    <li><a href="tel:8542153569">8542153569</a></li>
                                    <li><a href="mailto:johndeo@gmail.com">johndeo@gmail.com</a></li>
                                </ul>
                            </div>

                            <div className="common-tab-body">
                                <Tab.Container defaultActiveKey="evv"> 
                                    <Nav variant="tabs" className="pr-custom-tab-nav">
                                        <Nav.Item>
                                            <Nav.Link eventKey="demographic">Demographic</Nav.Link>
                                        </Nav.Item> 
                                        <Nav.Item>
                                            <Nav.Link eventKey="medical">Medical</Nav.Link>
                                        </Nav.Item> 
                                        <Nav.Item>
                                            <Nav.Link eventKey="records">Records</Nav.Link>
                                        </Nav.Item>  
                                        <Nav.Item>
                                            <Nav.Link eventKey="assessments">Assessments</Nav.Link>
                                        </Nav.Item>  
                                        <Nav.Item>
                                            <Nav.Link eventKey="eligibility">Eligibility</Nav.Link>
                                        </Nav.Item>  
                                        <Nav.Item>
                                            <Nav.Link eventKey="careplan">Care Plan</Nav.Link>
                                        </Nav.Item>   
                                        <Nav.Item>
                                            <Nav.Link eventKey="evv">EVV</Nav.Link>
                                        </Nav.Item>  
                                        <Nav.Item>
                                            <Nav.Link eventKey="checklist">Checklist</Nav.Link>
                                        </Nav.Item>   
                                    </Nav> 

                                    <Tab.Content className="pr-custom-tab-body p-0">
                                        <Tab.Pane eventKey="demographic"> 

                                            <div className="dashboard-title has-button">
                                                <h2 className="h3">Demographic Information</h2>
                                            </div>

                                            <ul className="pr-info-wrap">
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>referral source</p>
                                                        <h6>online search</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Gender</p>
                                                        <h6>Male</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>date of Birth</p>
                                                        <h6>23rd March, 2020</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>payer source</p>
                                                        <h6>private</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>weekly hours</p>
                                                        <h6>30 Hours</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>ideal schedule</p>
                                                        <h6>02:00PM - 07:00PM</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>smoking</p>
                                                        <h6>No</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>number of people living at member’s residence</p>
                                                        <h6>6</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>1st time using an agency?</p>
                                                        <h6>Yes</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>prior agency experience</p>
                                                        <h6>3 Years</h6>
                                                    </div>
                                                </li> 
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>discharge</p>
                                                        <h6>Yes</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>discharge reason</p>
                                                        <h6>deceased</h6>
                                                    </div>
                                                </li>
                                                <li className="info-6">
                                                    <div className="pr-info-card">
                                                        <p>discharge reason Notes</p>
                                                        <h6>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>emergency contact name</p>
                                                        <h6>Emerson Dorwart</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>emergency phone number</p>
                                                        <h6>541365987</h6>
                                                    </div>
                                                </li>
                                            </ul>

                                            <hr />

                                            <div className="dashboard-title has-button">
                                                <h2 className="h3">Residential Information</h2>
                                            </div>
 
                                            <ul className="pr-info-wrap"> 
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Country</p>
                                                        <h6>USA</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>State</p>
                                                        <h6>California</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>City</p>
                                                        <h6>Los Angeles</h6>
                                                    </div>
                                                </li> 
                                            </ul>
                                        </Tab.Pane> 

                                        <Tab.Pane eventKey="medical">  
                                            <div className="dashboard-title has-button">
                                                <h2 className="h3">Medical Information</h2>
                                            </div>

                                            <ul className="pr-info-wrap info-nofit-col">
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>medical diagnosis code</p>
                                                        <h6>5213</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>medicaid number</p>
                                                        <h6>Male</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>medicare number</p>
                                                        <h6>23rd March, 2020</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>insurance</p>
                                                        <h6>www.peoplekeep.com</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>insurance number</p>
                                                        <h6>30 Hours</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>case manager name</p>
                                                        <h6>02:00PM - 07:00PM</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>case manager number</p>
                                                        <h6>No</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>authorization number</p>
                                                        <h6>6</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>allergies</p>
                                                        <h6>Yes</h6>
                                                    </div>
                                                </li>
                                            </ul>
                                        </Tab.Pane>

                                        <Tab.Pane eventKey="records"> 

                                            <div className="dashboard-title has-button">
                                                <h2 className="h3">Records</h2>
                                                <CustomButton
                                                    lable="Upload"
                                                    onClick={() => setModalShow(true)}
                                                />
                                            </div> 

                                            <div className="row mb-20m">
                                                <div className="col-lg-3 col-md-6">
                                                    <div className="pr-download-box">
                                                        <div className="pr-download-inner"> 
                                                            <div className="pr-pdf-icon"><FaFilePdf/></div>
                                                            <h6>admission packet</h6>
                                                            <p>2 MB</p>

                                                            <DownloadBtn />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="col-lg-3 col-md-6">
                                                    <div className="pr-download-box">
                                                        <div className="pr-download-inner"> 
                                                            <div className="pr-pdf-icon"><FaFilePdf/></div>
                                                            <h6>advanced directives</h6>
                                                            <p>2 MB</p>

                                                            <DownloadBtn />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="col-lg-3 col-md-6">
                                                    <div className="pr-download-box">
                                                        <div className="pr-download-inner"> 
                                                            <div className="pr-pdf-icon"><FaFilePdf/></div>
                                                            <h6>HIPAA consent form</h6>
                                                            <p>2 MB</p>

                                                            <DownloadBtn />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="col-lg-3 col-md-6">
                                                    <div className="pr-download-box">
                                                        <div className="pr-download-inner"> 
                                                            <div className="pr-pdf-icon"><FaFilePdf/></div>
                                                            <h6>doctor script</h6>
                                                            <p>2 MB</p>

                                                            <DownloadBtn />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="col-lg-3 col-md-6">
                                                    <div className="pr-download-box">
                                                        <div className="pr-download-inner"> 
                                                            <div className="pr-pdf-icon"><FaFilePdf/></div>
                                                            <h6>Other Documents</h6>
                                                            <p>2 MB</p>

                                                            <DownloadBtn />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </Tab.Pane>

                                        <Tab.Pane eventKey="assessments">  
                                            <div className="dashboard-title has-button">
                                                <h2 className="h3">Assessments</h2>
                                            </div>

                                            <ul className="pr-info-wrap">
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Reassessment, post-hospitalization (date):</p>
                                                        <h6>23rd March, 2025</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Interruption in service, from (date):</p>
                                                        <h6>23rd March, 2025</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Client Address:</p>
                                                        <h6>23rd March, 2020</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Phone:</p>
                                                        <h6>5215465998</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Gender</p>
                                                        <h6>Male</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Date of Birth:</p>
                                                        <h6>24/09/1970</h6>
                                                    </div>
                                                </li>
                                                <li className="info-9">
                                                    <div className="pr-info-card">
                                                        <p>Existing Medical Diagnosis or Problems:</p>
                                                        <h6>No</h6>
                                                    </div>
                                                </li>
                                                <li className="info-12">
                                                    <div className="pr-info-card">
                                                        <p>Past Medical History</p>
                                                        <h6>No</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Primary MD</p>
                                                        <h6>02:00PM - 07:00PM</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Primary MD Phone</p>
                                                        <h6>No</h6>
                                                    </div>
                                                </li>

                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Primary MD Phone</p>
                                                        <h6>6</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Emergency Contact Phone</p>
                                                        <h6>Yes</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Emergency Contact Relationship</p>
                                                        <h6>Yes</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Name</p>
                                                        <h6>5213</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Phone</p>
                                                        <h6>Male</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Relationship</p>
                                                        <h6>23rd March, 2020</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Primary Caregive</p>
                                                        <h6>www.peoplekeep.com</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Relationship</p>
                                                        <h6>30 Hours</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Case Manager:</p>
                                                        <h6>02:00PM - 07:00PM</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Advance Directives</p>
                                                        <h6>Yes</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Advance Directives</p>
                                                        <h6>Yes</h6>
                                                    </div>
                                                </li>
                                                <li className="info-4">
                                                    <div className="pr-info-card">
                                                        <p>Does the client have a Medical Power of Attorney?</p>
                                                        <h6>No</h6>
                                                    </div>
                                                </li>
                                            </ul>

                                            <hr />

                                            <div className="dashboard-title has-button">
                                                <h2 className="h3">Emergency Preparedness</h2>
                                            </div>

                                            <ul className="pr-info-wrap info-nofit-col info-col-3">
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Priority Level</p>
                                                        <h6>I (PHC to contact within 24 hrs)</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Emergency Plan</p>
                                                        <h6>Remain in the home</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Emergency Preparedness info & education provided</p>
                                                        <h6>Yes</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Special Needs:</p>
                                                        <h6>Restricted Mobility</h6>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="pr-info-card">
                                                        <p>Other special needs</p>
                                                        <h6>02:00PM - 07:00PM</h6>
                                                    </div>
                                                </li>
                                            </ul>

                                            <hr />

                                            <div className="dashboard-title has-button">
                                                <h2 className="h3">Functional Status</h2>
                                            </div> 

                                            <div className="schedul-wrapper p-0">
                                                <div className="pr-table-head">
                                                    <h5>Listing</h5>
                                                </div>
                                                <Table responsive>
                                                    <thead>
                                                        <tr> 
                                                            <th>ADLs</th> 
                                                            <th>Independent</th> 
                                                            <th>Requires Assistance</th> 
                                                            <th>Dependent</th> 
                                                            <th>Comments</th>  
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        <tr>  
                                                            <td>Bathing</td> 
                                                            <td>02:00PM</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                        </tr> 
                                                    </tbody>
                                                    <tbody>
                                                        <tr>  
                                                            <td>Bathing</td> 
                                                            <td>02:00PM</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                        </tr> 
                                                    </tbody>
                                                    <tbody>
                                                        <tr>  
                                                            <td>Bathing</td> 
                                                            <td>02:00PM</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                        </tr> 
                                                    </tbody>
                                                    <tbody>
                                                        <tr>  
                                                            <td>Bathing</td> 
                                                            <td>02:00PM</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                        </tr> 
                                                    </tbody>
                                                    <tbody>
                                                        <tr>  
                                                            <td>Bathing</td> 
                                                            <td>02:00PM</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                        </tr> 
                                                    </tbody>
                                                </Table>
                                            </div>
                                        </Tab.Pane>
                                        
                                        <Tab.Pane eventKey="eligibility"> 
                                            <div className="dashboard-title has-button">
                                                <h2 className="h3">Eligibility</h2>
                                            </div>

                                            <div className="schedul-wrapper p-0">
                                                <div className="pr-table-head pr-for-flex">
                                                    <h5>Listing</h5>
                                                    
                                                    <div className="pr-table-dropwrap d-flex align-items-center"> 
                                                        <label>Categorize by:</label>
                                                        <Form.Select aria-label="Default select example"> 
                                                            <option value="Medicare">Medicare</option>
                                                            <option value="Insurance">Insurance</option>
                                                            <option value="Medicaid">Medicaid</option>
                                                        </Form.Select> 
                                                    </div>
                                                </div>

                                                <Table responsive>
                                                    <thead>
                                                        <tr> 
                                                            <th>Date</th> 
                                                            <th>Time</th> 
                                                            <th>Diagnosis</th> 
                                                            <th>Status</th> 
                                                            <th>Action</th>  
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        <tr>  
                                                            <td>23rd March, 2025</td> 
                                                            <td>02:00PM</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td className="completd"><span>Eligible</span></td> 
                                                            <td>
                                                                <ul className="tbl-btn-wrap d-flex gap-2 list-unstyled m-0">
                                                                    <li className="pr-edit">
                                                                        <Link to="/"><LuPencil /></Link>
                                                                    </li>
                                                                    <li className="pr-view">
                                                                        <Link to="/"><FiEye /></Link>
                                                                    </li>
                                                                </ul>    
                                                            </td> 
                                                        </tr>  
                                                        <tr>  
                                                            <td>Bathing</td> 
                                                            <td>02:00PM</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td className="cancel"><span>Ineligible</span></td> 
                                                            <td>
                                                                <ul className="tbl-btn-wrap d-flex gap-2 list-unstyled m-0">
                                                                    <li className="pr-edit">
                                                                        <Link to="/"><LuPencil /></Link>
                                                                    </li>
                                                                    <li className="pr-view">
                                                                        <Link to="/"><FiEye /></Link>
                                                                    </li>
                                                                </ul>    
                                                            </td> 
                                                        </tr>  
                                                        <tr>  
                                                            <td>Bathing</td> 
                                                            <td>02:00PM</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td className="completd"><span>Eligible</span></td> 
                                                            <td>
                                                                <ul className="tbl-btn-wrap d-flex gap-2 list-unstyled m-0">
                                                                    <li className="pr-edit">
                                                                        <Link to="/"><LuPencil /></Link>
                                                                    </li>
                                                                    <li className="pr-view">
                                                                        <Link to="/"><FiEye /></Link>
                                                                    </li>
                                                                </ul>    
                                                            </td> 
                                                        </tr>   
                                                        <tr>  
                                                            <td>Bathing</td> 
                                                            <td>02:00PM</td> 
                                                            <td>Acute URI (J06.9)</td> 
                                                            <td className="completd"><span>Eligible</span></td> 
                                                            <td>
                                                                <ul className="tbl-btn-wrap d-flex gap-2 list-unstyled m-0">
                                                                    <li className="pr-edit">
                                                                        <Link to="/"><LuPencil /></Link>
                                                                    </li>
                                                                    <li className="pr-view">
                                                                        <Link to="/"><FiEye /></Link>
                                                                    </li>
                                                                </ul>    
                                                            </td> 
                                                        </tr> 
                                                    </tbody> 
                                                </Table>
                                            </div>
                                        </Tab.Pane>

                                        <Tab.Pane eventKey="careplan">
                                            <div className="dashboard-title has-button">
                                                <h2 className="h3">Care Plans</h2>
                                            </div>

                                            <div className="pr-care-list">
                                                <ul>
                                                    <li>
                                                        <div className="pr-care-dtls">
                                                            <h6>bathing & grooming</h6>
                                                            <p>Daily</p>
                                                        </div>
                                                        <Button variant="link"><LuPencil /></Button>
                                                    </li>

                                                    <li>
                                                        <div className="pr-care-dtls">
                                                            <h6>ambulatory assistance</h6>
                                                            <p>Daily</p>
                                                        </div>
                                                        <Button variant="link"><LuPencil /></Button>
                                                    </li>

                                                    <li>
                                                        <div className="pr-care-dtls">
                                                            <h6>companionship</h6>
                                                            <p>Daily</p>
                                                        </div>
                                                        <Button variant="link"><LuPencil /></Button>
                                                    </li>

                                                    <li>
                                                        <div className="pr-care-dtls">
                                                            <h6>outdoor walks</h6>
                                                            <p>Daily</p>
                                                        </div>
                                                        <Button variant="link"><LuPencil /></Button>
                                                    </li>

                                                    <li>
                                                        <div className="pr-care-dtls">
                                                            <h6>dressing</h6>
                                                            <p>Daily</p>
                                                        </div>
                                                        <Button variant="link"><LuPencil /></Button>
                                                    </li>

                                                    <li>
                                                        <div className="pr-care-dtls">
                                                            <h6>meal prep</h6>
                                                            <p>Daily</p>
                                                        </div>
                                                        <Button variant="link"><LuPencil /></Button>
                                                    </li>

                                                    <li>
                                                        <div className="pr-care-dtls">
                                                            <h6>groceries</h6>
                                                            <p>Daily</p>
                                                        </div>
                                                        <Button variant="link"><LuPencil /></Button>
                                                    </li>

                                                    <li>
                                                        <div className="pr-care-dtls">
                                                            <h6>range of motion activities</h6>
                                                            <p>Daily</p>
                                                        </div>
                                                        <Button variant="link"><LuPencil /></Button>
                                                    </li>

                                                    <li>
                                                        <div className="pr-care-dtls">
                                                            <h6>transfer</h6>
                                                            <p>Daily</p>
                                                        </div>
                                                        <Button variant="link"><LuPencil /></Button>
                                                    </li>

                                                    <li>
                                                        <div className="pr-care-dtls">
                                                            <h6>medication reminder</h6>
                                                            <p>Daily</p>
                                                        </div>
                                                        <Button variant="link"><LuPencil /></Button>
                                                    </li>

                                                    <li>
                                                        <div className="pr-care-dtls">
                                                            <h6>medical appointment assistance</h6>
                                                            <p>Daily</p>
                                                        </div>
                                                        <Button variant="link"><LuPencil /></Button>
                                                    </li>

                                                    <li>
                                                        <div className="pr-care-dtls">
                                                            <h6>general observation</h6>
                                                            <p>Daily</p>
                                                        </div>
                                                        <Button variant="link"><LuPencil /></Button>
                                                    </li>

                                                    <li>
                                                        <div className="pr-care-dtls">
                                                            <h6>light housekeeping</h6>
                                                            <p>Daily</p>
                                                        </div>
                                                        <Button variant="link"><LuPencil /></Button>
                                                    </li>
                                                </ul>
                                            </div>

                                            <CustomButton
                                                lable="Add" 
                                                onClick={() => setModalShow2(true)}
                                            />
                                        </Tab.Pane>

                                        <Tab.Pane eventKey="evv"> 
                                            <div className="dashboard-title has-button">
                                                <h2 className="h3">EVV</h2>
                                            </div> 
                                            <div className="row">
                                                <div className="data-label-row">
                                                    <div className="data-label">
                                                        <label>Caregiver’s Name:</label>
                                                        <p>Emery Gouse</p>
                                                    </div> 
                                                    <div className="data-label">
                                                        <label>Caregiver’s Code:</label>
                                                        <p>508621</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="evv-work-calender">
                                                <WeeklyClockView />
                                            </div>
                                        </Tab.Pane>

                                        <Tab.Pane eventKey="checklist">
                                            <div className="dashboard-title has-button">
                                                <h2 className="h3">Checklist</h2>
                                            </div> 

                                            <div className="ss-checklist-holder">
                                                <ul>
                                                    <li>
                                                        <Form.Check 
                                                            type="checkbox"
                                                            id="checkbox-1"
                                                            label="Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s."
                                                        />
                                                    </li>
                                                    <li>
                                                        <Form.Check 
                                                            type="checkbox"
                                                            id="checkbox-2"
                                                            label="Lorem Ipsum is simply dummy text of the printing and typesetting industry."
                                                        />
                                                    </li>
                                                    <li>
                                                        <Form.Check 
                                                            type="checkbox"
                                                            id="checkbox-3"
                                                            label="Lorem Ipsum is simply dummy text of the printing and typesetting industry."
                                                        />
                                                    </li>
                                                    <li>
                                                        <Form.Check 
                                                            type="checkbox"
                                                            id="checkbox-4"
                                                            label="Lorem Ipsum is simply dummy text of the printing and typesetting industry."
                                                        />
                                                    </li>
                                                    <li>
                                                        <Form.Check 
                                                            type="checkbox"
                                                            id="checkbox-5"
                                                            label="Lorem Ipsum is simply dummy text of the printing and typesetting industry."
                                                        />
                                                    </li>
                                                </ul>
                                                <div className="ss-add-item-wrap">
                                                    <InputField
                                                        name="Add new item"
                                                        id="add"
                                                        value=""
                                                        type="text"
                                                        placeholder="Add new item"
                                                        className="form-control no-icon"
                                                    />
                                                    <CustomButton
                                                        lable="Add"
                                                    />
                                                </div>
                                            </div>
                                        </Tab.Pane>
                                    </Tab.Content>  
                                </Tab.Container>
                            </div>
                        </div> 
                    </div>
                </main>

                <Modal
                    show={modalShow}
                    onHide={() => setModalShow(false)}
                    aria-labelledby="contained-modal-title-vcenter"
                    centered
                >
                    <Modal.Header closeButton>
                        <h3>Upload Document</h3>
                    </Modal.Header>
                    <Modal.Body>
                        <div className="modal-form-wrap"> 
                            <div className="form-group position-relative"> 
                                <div className="ss-upload-wrapper">
                                    <input type="file" />
                                    <img src={ImagePath.docUpload} alt="docUpload" />
                                    <p>Click or drop a picture here</p>
                                </div>
                            </div>
                            <CustomButton lable="Upload" className="ss-btn-full" />
                        </div>
                    </Modal.Body>
                </Modal>


                <Modal
                    show={modalShow2}
                    onHide={() => setModalShow2(false)}
                    aria-labelledby="contained-modal-title-vcenter"
                    centered
                >
                    <Modal.Header closeButton>
                        <h3>Add Care Plan</h3>
                    </Modal.Header>
                    <Modal.Body>
                        <div className="modal-form-wrap">
                            <InputField
                                type="text"
                                placeholder="Enter care plan"
                                id="cname"
                                name="cname"
                                label="Care plan"
                                value=""
                                className="form-control no-icon"
                            /> 

                            <div className="row">
                                <div className="col-lg-6 form-group"> 
                                    <label>Schedule Date</label>
                                    <DatePicker
                                        selected={startDate}
                                        wrapperClassName="ss-date-picker"
                                        onChange={(date: Date | null) => setStartDate(date)}
                                    /> 
                                </div>
                                <div className="col-lg-6"> 
                                    <InputDropdown
                                        label="Days"
                                        options={["1", "2", "3"]}
                                        className='form-select no-icon'
                                        defaultPlaceholder="Select days" 
                                    /> 
                                </div>
                            </div>

                            <CustomButton lable="Add" className="ss-btn-full" />
                        </div>
                    </Modal.Body>
                </Modal>

                <Footer />
            </div>
        </div>
    );
};

export default PatientDetailsEVV;
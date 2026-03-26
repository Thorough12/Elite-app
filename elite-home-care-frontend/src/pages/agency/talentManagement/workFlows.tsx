/* eslint-disable no-irregular-whitespace */
import CustomButton from '../../../components/common/CustomButton';
import Footer from '../../../components/layouts/Footer';
import Header from '../../../components/layouts/Header';
import Sidebar from '../../../components/layouts/Sidebar';

import { FaFilePdf } from 'react-icons/fa';
import { FaCircleUser } from 'react-icons/fa6';

import { ImagePath } from '../../../theme/ImagePath';

// import Nav from 'react-bootstrap/Nav';
import { Nav, Tab } from 'react-bootstrap';
import Modal from 'react-bootstrap/Modal';

import { useState } from 'react';
import BackButton from '../../../components/common/BackButton';

const WorkFlow: React.FC = () => {
  const [modalShow, setModalShow] = useState(false);

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <BackButton />

            <div className="common-tab-wrap">
              <div className="common-tab-header">
                <div className="common-tab-user">
                  <FaCircleUser className="common-tab-user-icon" />
                  <div className="common-tab-user-dtls">
                    <h3>Gretchen Dorwart</h3>
                    <p>Field Staff</p>
                  </div>
                </div>

                <ul className="common-tab-contact">
                  <li>
                    <a href="tel:8542153569">8542153569</a>
                  </li>
                  <li>
                    <a href="mailto:johndeo@gmail.com">johndeo@gmail.com</a>
                  </li>
                </ul>
              </div>

              <div className="common-tab-body">
                <Tab.Container defaultActiveKey="general">
                  <Nav variant="tabs" className="pr-custom-tab-nav">
                    <Nav.Item>
                      <Nav.Link eventKey="general">General</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="personnel">Personnel</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                      <Nav.Link eventKey="health">Health</Nav.Link>
                    </Nav.Item>
                  </Nav>

                  <Tab.Content className="pr-custom-tab-body p-0">
                    <Tab.Pane eventKey="general">
                      <div className="dashboard-title has-button">
                        <h2 className="h3">Official Information</h2>
                      </div>

                      <ul className="pr-info-wrap info-nofit-col">
                        <li>
                          <div className="pr-info-card">
                            <p>Working years with company</p>
                            <h6>5 Years</h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>years of relevant experience</p>
                            <h6>10 Years</h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>Employee ID</p>
                            <h6>655#A54</h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>date of birth</p>
                            <h6>12/05/1990</h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>date of hire</p>
                            <h6>23rd March, 2020</h6>
                          </div>
                        </li>
                        <li>
                          <div className="pr-info-card">
                            <p>Recent Assign Task</p>
                            <h6>Completed</h6>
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
                        <li className="info-12">
                          <div className="pr-info-card">
                            <p>Notes</p>
                            <h6>
                              Lorem Ipsum is simply dummy text of the printing
                              and typesetting industry. Lorem Ipsum has been the
                              industry's standard dummy text ever since the
                              1500s,
                            </h6>
                          </div>
                        </li>
                      </ul>

                      <hr />

                      <div className="dashboard-title has-button">
                        <h2 className="h3">Residential Information</h2>
                      </div>

                      <ul className="pr-info-wrap info-first-12">
                        <li>
                          <div className="pr-info-card">
                            <p>Address</p>
                            <h6>446 East 86th Street, 2EF, 10028</h6>
                          </div>
                        </li>
                      </ul>
                      <ul className="pr-info-wrap info-first-12">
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
                            <h6>Los Angeles#5685W</h6>
                          </div>
                        </li>
                      </ul>
                    </Tab.Pane>
                    <Tab.Pane eventKey="personnel">
                      <div className="dashboard-title has-button">
                        <h2 className="h3">Personnel Records</h2>
                        <CustomButton
                          lable="Upload"
                          onClick={() => setModalShow(true)}
                        />
                      </div>

                      <div className="row mb-20m">
                        <div className="col-xl-3 col-lg-4 col-md-6">
                          <div className="pr-download-box">
                            <div className="pr-download-inner">
                              <div className="pr-pdf-icon">
                                <FaFilePdf />
                              </div>
                              <h6>Application</h6>
                              <p>2 MB</p>
                            </div>
                          </div>
                        </div>
                        <div className="col-xl-3 col-lg-4 col-md-6">
                          <div className="pr-download-box">
                            <div className="pr-download-inner">
                              <div className="pr-pdf-icon">
                                <FaFilePdf />
                              </div>
                              <h6>Voter ID</h6>
                              <p>2 MB</p>
                            </div>
                          </div>
                        </div>
                        <div className="col-xl-3 col-lg-4 col-md-6">
                          <div className="pr-download-box">
                            <div className="pr-download-inner">
                              <div className="pr-pdf-icon">
                                <FaFilePdf />
                              </div>
                              <h6>Social Security card</h6>
                              <p>2 MB</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Tab.Pane>
                    <Tab.Pane eventKey="health">
                      <div className="dashboard-title has-button">
                        <h2 className="h3">Health Records</h2>
                        <CustomButton
                          lable="Upload"
                          onClick={() => setModalShow(true)}
                        />
                      </div>

                      <div className="row mb-20m">
                        <div className="col-xl-3 col-lg-4 col-md-6">
                          <div className="pr-download-box">
                            <div className="pr-download-inner">
                              <div className="pr-pdf-icon">
                                <FaFilePdf />
                              </div>
                              <h6>Initial physical exam report</h6>
                              <p>2 MB</p>
                            </div>
                          </div>
                        </div>
                        <div className="col-xl-3 col-lg-4 col-md-6">
                          <div className="pr-download-box">
                            <div className="pr-download-inner">
                              <div className="pr-pdf-icon">
                                <FaFilePdf />
                              </div>
                              <h6>Medical clearance certificate</h6>
                              <p>2 MB</p>
                            </div>
                          </div>
                        </div>
                        <div className="col-xl-3 col-lg-4 col-md-6">
                          <div className="pr-download-box">
                            <div className="pr-download-inner">
                              <div className="pr-pdf-icon">
                                <FaFilePdf />
                              </div>
                              <h6>Proof of required vaccinations</h6>
                              <p>2 MB</p>
                            </div>
                          </div>
                        </div>
                        <div className="col-xl-3 col-lg-4 col-md-6">
                          <div className="pr-download-box">
                            <div className="pr-download-inner">
                              <div className="pr-pdf-icon">
                                <FaFilePdf />
                              </div>
                              <h6>Health declaration</h6>
                              <p>2 MB</p>
                            </div>
                          </div>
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

        <Footer />
      </div>
    </div>
  );
};

export default WorkFlow;

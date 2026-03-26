/* eslint-disable @typescript-eslint/no-explicit-any */
import Footer from '../../../../../components/layouts/Footer';
import Header from '../../../../../components/layouts/Header';
import Sidebar from '../../../../../components/layouts/Sidebar';

import Table from 'react-bootstrap/Table';
import CustomButton from '../../../../../components/common/CustomButton';

import Modal from 'react-bootstrap/Modal';
import { FaCalendar, FaCircleUser } from 'react-icons/fa6';
import { ImagePath } from '../../../../../theme/ImagePath';

import { useParams } from 'react-router-dom';
import useSWR from 'swr';
import { getApiUrl } from '../../../../../config/api';
import { fetcher } from '../../../../../hooks/useEmployees';

import React, { useState } from 'react';

const Caregivers: React.FC = () => {
  const { id } = useParams();
  const { data } = useSWR(getApiUrl(`/agency/reviews/${id}`), fetcher);
  const [modalShow, setModalShow] = useState(false);
  const reviewData = data?.data;
  const reviewChar = reviewData?.review_char || [];
  const lastReviewDate = reviewData?.review?.last_review_date;
  const currentReviewDate = reviewData?.review?.current_review_date;
  const revieweeName = reviewData?.reviewee_name;
  const revieweeRole = reviewData?.reviewee_role;
  const currentGoal = reviewData?.current_review_goal;
  const nextGoal = reviewData?.upcoming_review_goal;
  const employee_name = reviewData?.employee_name;
  const role = reviewData?.employee_role;
  const employee_id = reviewData?.employee_id;

  console.log(reviewData, 'Review Data');

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-title">
              <h2>Performance Review</h2>
            </div>

            <div className="common-tab-wrap mb-30">
              <div className="common-tab-header">
                <div className="common-tab-user">
                  <FaCircleUser className="common-tab-user-icon" />
                  <div className="common-tab-user-dtls">
                    <h3>{revieweeName || '-'}</h3>
                    <p>{revieweeRole || '-'}</p>
                  </div>
                </div>
              </div>

              <div className="common-tab-body pt-30">
                <div className="common-tab-body pt-30">
                  <div className="dashboard-title has-button mb-20">
                    <h2 className="h3">Information</h2>
                  </div>

                  <ul className="pr-info-wrap">
                    <li>
                      <div className="pr-info-card">
                        <p>Employee ID</p>
                        <h6>{employee_id}</h6>
                      </div>
                    </li>
                    <li>
                      <div className="pr-info-card">
                        <p>Reviewer Name</p>
                        <h6>{employee_name}</h6>
                      </div>
                    </li>
                    <li>
                      <div className="pr-info-card">
                        <p>Role</p>
                        <h6>{role}</h6>
                      </div>
                    </li>
                  </ul>
                </div>

                {/* You can add more info here if available in API */}
              </div>
            </div>

            <div className="review-date-wrap">
              <div className="row">
                <div className="col-xl-3 col-lg-4 col-md-6">
                  <div className="review-date-box">
                    <div className="review-date-head">
                      <h6>Last Review Date</h6>
                    </div>
                    <div className="review-date-text">
                      <FaCalendar />{' '}
                      <h6>{lastReviewDate ? lastReviewDate : '-'}</h6>
                    </div>
                  </div>
                </div>
                <div className="col-xl-3 col-lg-4 col-md-6">
                  <div className="review-date-box">
                    <div className="review-date-head">
                      <h6>Current Review Date</h6>
                    </div>
                    <div className="review-date-text">
                      <FaCalendar />{' '}
                      <h6>{currentReviewDate ? currentReviewDate : '-'}</h6>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="schedul-wrapper grid-design">
              <div className="pr-table-head pr-for-flex">
                <h5>Charactaristics</h5>
              </div>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Characteristic</th>
                    <th>Disatisfactory</th>
                    <th>Satisfactory</th>
                    <th>Good</th>
                    <th>Excellent</th>
                  </tr>
                </thead>
                <tbody>
                  {reviewChar.map((char: any) => (
                    <tr key={char.id}>
                      <td>{char.characteristic}</td>
                      <td>
                        {char.rating === 'Dissatisfactory' ? (
                          <img src={ImagePath.checkRed} alt="" />
                        ) : null}
                      </td>
                      <td>
                        {char.rating === 'Satisfactory' ? (
                          <img src={ImagePath.checkPurple} alt="" />
                        ) : null}
                      </td>
                      <td>
                        {char.rating === 'Good' ? (
                          <img src={ImagePath.checkPurple} alt="" />
                        ) : null}
                      </td>
                      <td>
                        {char.rating === 'Excellent' ? (
                          <img src={ImagePath.checkGreen} alt="" />
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>

            <div className="goals-wrap">
              <div className="row">
                <div className="col-lg-6">
                  <div className="goals-boxs">
                    <div className="goals-head">
                      <h4>Current Goal</h4>
                    </div>
                    <div className="goals-text">
                      <h6>{currentGoal?.title || '-'}</h6>
                      <p>{currentGoal?.description || '-'}</p>
                      <p>{currentGoal?.comment || ''}</p>
                    </div>
                  </div>
                </div>
                <div className="col-lg-6">
                  <div className="goals-boxs">
                    <div className="goals-head">
                      <h4>Next Goal</h4>
                    </div>
                    <div className="goals-text">
                      <h6>{nextGoal?.title || '-'}</h6>
                      <p>{nextGoal?.description || '-'}</p>
                      <p>{nextGoal?.comment || ''}</p>
                    </div>
                  </div>
                </div>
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

export default Caregivers;

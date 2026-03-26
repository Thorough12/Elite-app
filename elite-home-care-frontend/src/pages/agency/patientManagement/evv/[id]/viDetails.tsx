/* eslint-disable @typescript-eslint/no-explicit-any */

import CustomButton from '../../../../../components/common/CustomButton';
import InputDropdown from '../../../../../components/common/InputDropdown';
import InputField from '../../../../../components/common/InputField';
import Footer from '../../../../../components/layouts/Footer';
import Header from '../../../../../components/layouts/Header';
import Sidebar from '../../../../../components/layouts/Sidebar';

import { Accordion } from 'react-bootstrap';
import Modal from 'react-bootstrap/Modal';

import { ImagePath } from '../../../../../theme/ImagePath';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';

import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

import { RxSpeakerLoud } from 'react-icons/rx';

import AudioPlayer from 'react-h5-audio-player';
import 'react-h5-audio-player/lib/styles.css';
import { IoIosPause } from 'react-icons/io';
import { IoPlay } from 'react-icons/io5';
import useSWR from 'swr';
import BackButton from '../../../../../components/common/BackButton';
import Loader from '../../../../../components/common/Loader';
import { getApiUrl } from '../../../../../config/api';
import { fetcher } from '../../../../../hooks/useEmployees';
import { patch } from '../../../../../utils/apiUtils';

const PatientDetailsEVVviDetails: React.FC = () => {
  const { uid, aid } = useParams();
  const [modalShow, setModalShow] = useState(false);
  const [modalShow2, setModalShow2] = useState(false);
  const [timeDisputeModal, setTimeDisputeModal] = useState(false);
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [disputeData, setDisputeData] = useState({
    checkin: '',
    checkout: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const url = getApiUrl(`/agency/view-attendance/${uid}/${aid}`);

  const { data, isLoading, mutate } = useSWR(url, fetcher);

  // Initialize dispute data when attendance data is available
  const initializeDisputeData = () => {
    if (data?.data?.attendance) {
      setDisputeData({
        checkin: data.data.attendance.checkin || '',
        checkout: data.data.attendance.checkout || '',
      });
    }
  };

  // Handle opening time dispute modal
  const handleTimeDisputeOpen = () => {
    initializeDisputeData();
    setTimeDisputeModal(true);
  };

  // Handle form input changes
  const handleInputChange = (field: string, value: string) => {
    setDisputeData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle time dispute submission
  const handleTimeDisputeSubmit = async () => {
    try {
      setIsSubmitting(true);

      if (!disputeData.checkin || !disputeData.checkout) {
        toast.error('Please fill in both check-in and check-out times');
        return;
      }

      await patch(getApiUrl(`/agency/change-attendance/${aid}`), {
        checkin: disputeData.checkin,
        checkout: disputeData.checkout,
      });
      mutate(); // Refresh the data after updating
    } catch (error) {
      console.error('Error updating attendance:', error);
    } finally {
      setIsSubmitting(false);
      setTimeDisputeModal(false);
    }
  };

  if (isLoading) return <Loader />;

  const schedule_task = data?.data?.schedule_task?.filter(
    (task: any) => task.is_completed
  );

  console.log("data?.data?.notes-------", data?.data?.notes)

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <BackButton />
            <div className="common-tab-body">
              <div className="dashboard-title">
                <h2 className="h3">VI Information</h2>
              </div>
              <ul className="pr-info-wrap">
                <li>
                  <div className="pr-info-card">
                    <p>Unique Code</p>
                    <h6>{data?.data?.unique_code}</h6>
                  </div>
                </li>
                <li>
                  <div className="pr-info-card">
                    <p>Service address</p>
                    <h6>{data?.data?.schedule?.address}</h6>
                  </div>
                </li>
                <li>
                  <div className="pr-info-card">
                    <p>Name</p>
                    <h6>{data?.data?.name}</h6>
                  </div>
                </li>
                <li>
                  <div className="pr-info-card">
                    <p>Role</p>
                    <h6>{data?.data?.role}</h6>
                  </div>
                </li>
              </ul>
              <ul className="pr-info-wrap">
                <li>
                  <div className="pr-info-card">
                    <p>Date</p>
                    <h6>{data?.data?.attendance?.date}</h6>
                  </div>
                </li>
                <li>
                  <div className="pr-info-card">
                    <p>Missed Shifts</p>
                    <h6>{data?.data?.attendance?.missing_count}</h6>
                  </div>
                </li>
                <li>
                  <div className="pr-info-card">
                    <p>Assigned Hours</p>
                    <h6>{data?.data?.attendance?.total_assigned_hour}</h6>
                  </div>
                </li>
                <li>
                  <div className="pr-info-card">
                    <p>Worked Hours</p>
                    <h6>{data?.data?.attendance?.total_hour}</h6>
                  </div>
                </li>
              </ul>
              <ul className="pr-info-wrap">
                <li>
                  <div className="pr-info-card">
                    <p>Patient Name</p>
                    <h6>{data?.data?.attendance?.member_name}</h6>
                  </div>
                </li>
                <li>
                  <div className="pr-info-card">
                    <p>Clock In</p>
                    <h6>{data?.data?.attendance?.checkin}</h6>
                  </div>
                </li>
                <li>
                  <div className="pr-info-card">
                    <p>Clock Out</p>
                    <h6>{data?.data?.attendance?.checkout}</h6>
                  </div>
                </li>
                <li>
                  <CustomButton
                    className="btn-small"
                    lable="Handle disputed time entries"
                    onClick={handleTimeDisputeOpen}
                  />
                </li>
              </ul>
              <div className="row ss-notice-card-row">
                <div className="col-lg-6">
                  <div className="ss-notice-card">
                    <div className="ss-nc-header">
                      <h4>Completed tasks </h4>
                    </div>
                    <div className="ss-nc-body">
                      <ul>
                        {schedule_task?.map((task: any) => {
                          return (
                            <li key={task.careplan_id}>{task.careplan_name}</li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="col-lg-6">
                  <div className="ss-notice-card">
                    <div className="ss-nc-header">
                      <h4>Payer Source</h4>
                    </div>
                    <div className="ss-nc-body">
                      <ul>
                        <li>{data?.data?.payer_source}</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              <div className="dashboard-title">
                <h4>Notes</h4>
              </div>
              <div className="vi-notes-accor-row">
                <Accordion defaultActiveKey="0" className="ss-audio-accordian">
                  <div className="row">
                    <div className="col-lg-6">
                      {data?.data?.notes?.map((note: any, index: number) => {
                        return (
                          <Accordion.Item
                            eventKey={index.toString()}
                            key={index}
                          >
                            <Accordion.Header>
                              {note.created_at
                                ? (() => {
                                  const date = new Date(note.created_at);
                                  const day = date.getDate();
                                  const monthNames = [
                                    'January',
                                    'February',
                                    'March',
                                    'April',
                                    'May',
                                    'June',
                                    'July',
                                    'August',
                                    'September',
                                    'October',
                                    'November',
                                    'December',
                                  ];
                                  const month = monthNames[date.getMonth()];
                                  const year = date.getFullYear();
                                  const getOrdinal = (n: number) => {
                                    if (n > 3 && n < 21) return 'th';
                                    switch (n % 10) {
                                      case 1:
                                        return 'st';
                                      case 2:
                                        return 'nd';
                                      case 3:
                                        return 'rd';
                                      default:
                                        return 'th';
                                    }
                                  };
                                  return `${day}${getOrdinal(
                                    day
                                  )} ${month} ${year}`;
                                })()
                                : ''}
                            </Accordion.Header>
                            <Accordion.Body>
                              {note?.voice_note_text && <p>{note?.voice_note_text}</p>}
                              <div className="audio-wrapper-holder">
                                {note?.voice_note_url &&
                                  <>
                                    <div className="audio-player-title">
                                      <RxSpeakerLoud />
                                      <h6>Audio Recording:</h6>
                                    </div>
                                    <div className="audio-player-wrap">
                                      <AudioPlayer
                                        src={note.voice_note_url}
                                        onPlay={() => console.log('Playing')}
                                        customAdditionalControls={[]}
                                        customVolumeControls={[]}
                                        showJumpControls={false}
                                        layout="horizontal"
                                        customIcons={{
                                          play: <IoPlay />,
                                          pause: <IoIosPause />,
                                        }}
                                      />
                                    </div>
                                  </>
                                }

                                <div className="audio-player-btns">
                                  {
                                    note?.voice_note_url && <CustomButton
                                      className="btn-small"
                                      lable="Download Audio"
                                      onClick={() => {
                                        if (
                                          note.voice_note_url &&
                                          typeof note.voice_note_url ===
                                          'string' &&
                                          note.voice_note_url.trim() !== ''
                                        ) {
                                          const link =
                                            document.createElement('a');
                                          link.href = note.voice_note_url;
                                          link.download = `audio_${note.created_at || index
                                            }.mp3`;
                                          document.body.appendChild(link);
                                          link.click();
                                          document.body.removeChild(link);
                                        } else {
                                          alert(
                                            'No audio file available to download.'
                                          );
                                        }
                                      }}
                                    />
                                  }
                                  {note?.voice_note_text && <CustomButton
                                    className="btn-border btn-small"
                                    lable="Print Notes"
                                    onClick={() => {
                                      if (
                                        note.voice_note_text &&
                                        typeof note.voice_note_text ===
                                        'string' &&
                                        note.voice_note_text.trim() !== ''
                                      ) {
                                        const printWindow = window.open(
                                          '',
                                          '',
                                          'height=600,width=800'
                                        );
                                        if (printWindow) {
                                          printWindow.document.write(
                                            '<html><head><title>Print Notes</title></head><body>'
                                          );
                                          printWindow.document.write(
                                            `<pre>${note?.voice_note_text}</pre>`
                                          );
                                          printWindow.document.write(
                                            '</body></html>'
                                          );
                                          printWindow.document.close();
                                          printWindow.focus();
                                          printWindow.print();
                                        }
                                      }
                                    }}
                                  />
                                  }
                                </div>
                              </div>
                            </Accordion.Body>
                          </Accordion.Item>
                        );
                      })}
                    </div>
                  </div>
                </Accordion>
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
                    options={['1', '2', '3']}
                    className="form-select no-icon"
                    defaultPlaceholder="Select days"
                  />
                </div>
              </div>

              <CustomButton lable="Add" className="ss-btn-full" />
            </div>
          </Modal.Body>
        </Modal>

        <Modal
          show={timeDisputeModal}
          onHide={() => setTimeDisputeModal(false)}
          aria-labelledby="contained-modal-title-vcenter"
          centered
        >
          <Modal.Header closeButton>
            <h3>Time Dispute</h3>
          </Modal.Header>
          <Modal.Body>
            <div className="modal-form-wrap">
              <div className="row">
                <div className="col-lg-6">
                  <InputField
                    type="time"
                    placeholder="Enter check-in time"
                    id="checkin"
                    name="checkin"
                    label="Check-in Time"
                    value={disputeData.checkin}
                    onChange={e => handleInputChange('checkin', e.target.value)}
                    className="form-control no-icon"
                  />
                </div>
                <div className="col-lg-6">
                  <InputField
                    type="time"
                    placeholder="Enter check-out time"
                    id="checkout"
                    name="checkout"
                    label="Check-out Time"
                    value={disputeData.checkout}
                    onChange={e =>
                      handleInputChange('checkout', e.target.value)
                    }
                    className="form-control no-icon"
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-lg-6">
                  <CustomButton
                    lable="Cancel"
                    className="btn-border ss-btn-full"
                    onClick={() => setTimeDisputeModal(false)}
                  />
                </div>
                <div className="col-lg-6">
                  <CustomButton
                    lable="Update Times"
                    className="ss-btn-full"
                    onClick={handleTimeDisputeSubmit}
                    isSubmitting={isSubmitting}
                    loadingText="Updating..."
                  />
                </div>
              </div>
            </div>
          </Modal.Body>
        </Modal>

        <Footer />
      </div>
    </div>
  );
};

export default PatientDetailsEVVviDetails;

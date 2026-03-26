/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import Footer from '../../../components/layouts/Footer';
import Header from '../../../components/layouts/Header';
import Sidebar from '../../../components/layouts/Sidebar';

import CaregiverTabAssessments from './CaregiverTabAssessments';
import CaregiverTabGeneral from './CaregiverTabGeneral';
import CaregiverTabHealth from './CaregiverTabHealth';
import CaregiverTabPersonnel from './CaregiverTabPersonnel';

import { Modal, Nav, Tab } from 'react-bootstrap';
import CaregiverProfileHeader from '../../../components/caregivers/CaregiverProfileHeader';

import React, { useEffect, useRef, useState } from 'react';

import { useParams } from 'react-router-dom';
import BackButton from '../../../components/common/BackButton';
import { useCaregiverProfile } from '../../../hooks/useCaregiverProfile';

import CaregiverError from '../../../components/caregivers/CaregiverError';
import CaregiverSkeleton from '../../../components/caregivers/CaregiverSkeleton';
import CustomButton from '../../../components/common/CustomButton';
import { getApiUrl } from '../../../config/api';
import { get, post } from '../../../utils/apiUtils';

const Caregivers: React.FC = () => {
  const [modalShow, setModalShow] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('general');
  const [foldertab, setFoldertab] = useState<string>('');
  const [foldername, setFoldername] = useState<string>('');
  const [folders, setFolders] = useState<any[]>([]);
  const [disabled, setDisabled] = useState<boolean>(false);
  const [foldersLoading, setFoldersLoading] = useState<boolean>(false);

  // Use a ref to track the current request
  const currentRequestRef = useRef<AbortController | null>(null);

  const getFolders = async () => {
    // Abort any ongoing requests
    if (currentRequestRef.current) {
      currentRequestRef.current.abort();
    }

    // Create a new abort controller for this request
    const abortController = new AbortController();
    currentRequestRef.current = abortController;

    setFoldersLoading(true);
    // Clear folders first to prevent showing old data
    setFolders([]);

    try {
      const url = getApiUrl(
        `/agency/category/${foldertab}/folder?page=1&page_size=100000000`
      );
      const response = await get(url, { signal: abortController.signal });

      // Only update state if this is still the current request
      if (currentRequestRef.current === abortController) {
        setFolders(response?.data?.data.folders || []);
        setFoldersLoading(false);
      }
    } catch (error: any) {
      // Ignore aborted requests
      if (error?.name !== 'AbortError') {
        console.error('Error fetching folders:', error);
        setFoldersLoading(false);
      }
    } finally {
      // Clear the reference if this is the current request
      if (currentRequestRef.current === abortController) {
        currentRequestRef.current = null;
      }
    }
  };

  const { id } = useParams<{ id: string }>();

  const { user, profile, isLoading, error, mutate } = useCaregiverProfile(
    id || ''
  );

  const handleaddFolder = async () => {
    setDisabled(true);
    const url = getApiUrl(`/agency/category/${foldertab}/folder`);
    const name = foldername.trim();

    await post(url, {
      name,
    });

    mutate();
    setModalShow(false);
    getFolders();
    setDisabled(false);
  };

  useEffect(() => {
    if (foldertab !== '') {
      // Reset any existing data first
      setFolders([]);
      // Then fetch new data
      getFolders();
    }
  }, [foldertab]);

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <BackButton />
            {isLoading ? (
              <CaregiverSkeleton />
            ) : error ? (
              <CaregiverError />
            ) : (
              <div className="common-tab-wrap">
                <CaregiverProfileHeader user={user} profile={profile} />
                <div className="common-tab-body">
                  <Tab.Container
                    defaultActiveKey="general"
                    activeKey={activeTab}
                    onSelect={k => setActiveTab(k || 'general')}
                  >
                    <Nav variant="tabs" className="pr-custom-tab-nav">
                      <Nav.Item>
                        <Nav.Link
                          eventKey="general"
                          onClick={() => {
                            setFoldertab('');
                            setFolders([]);
                          }}
                        >
                          General
                        </Nav.Link>
                      </Nav.Item>
                      <Nav.Item>
                        <Nav.Link
                          eventKey="personal"
                          onClick={() => {
                            setFolders([]); // Clear folders immediately
                            setFoldersLoading(true); // Set loading state immediately
                            // First reset the current tab, then set the new one with a slight delay
                            setFoldertab('');
                            setTimeout(() => {
                              setFoldertab('personal');
                            }, 50);
                          }}
                        >
                          Personal
                        </Nav.Link>
                      </Nav.Item>
                      <Nav.Item>
                        <Nav.Link
                          eventKey="health"
                          onClick={() => {
                            setFolders([]); // Clear folders immediately
                            setFoldersLoading(true); // Set loading state immediately
                            // First reset the current tab, then set the new one with a slight delay
                            setFoldertab('');
                            setTimeout(() => {
                              setFoldertab('health');
                            }, 50);
                          }}
                        >
                          Health
                        </Nav.Link>
                      </Nav.Item>
                      <Nav.Item>
                        <Nav.Link
                          eventKey="assessments"
                          onClick={() => {
                            setFolders([]); // Clear folders immediately
                            setFoldersLoading(true); // Set loading state immediately
                            // First reset the current tab, then set the new one with a slight delay
                            setFoldertab('');
                            setTimeout(() => {
                              setFoldertab('assessments');
                            }, 50);
                          }}
                        >
                          Assessments
                        </Nav.Link>
                      </Nav.Item>
                    </Nav>
                    <Tab.Content className="pr-custom-tab-body p-0">
                      <Tab.Pane eventKey="general">
                        <CaregiverTabGeneral user={user} profile={profile} />
                      </Tab.Pane>
                      <Tab.Pane eventKey="personal">
                        <CaregiverTabPersonnel
                          folders={folders}
                          setModalShow={setModalShow}
                          foldersLoading={foldersLoading}
                          onFolderDeleted={getFolders}
                        />
                      </Tab.Pane>
                      <Tab.Pane eventKey="health">
                        <CaregiverTabHealth
                          folders={folders}
                          setModalShow={setModalShow}
                          foldersLoading={foldersLoading}
                        />
                      </Tab.Pane>
                      <Tab.Pane eventKey="assessments">
                        <CaregiverTabAssessments
                          folders={folders}
                          setModalShow={setModalShow}
                          foldersLoading={foldersLoading}
                        />
                      </Tab.Pane>
                    </Tab.Content>
                  </Tab.Container>
                </div>
              </div>
            )}
          </div>
        </main>
        <Modal
          show={modalShow}
          onHide={() => setModalShow(false)}
          size="lg"
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title>Add Folder</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <input
              type="text"
              name="fodlername"
              className="form-control"
              placeholder="Enter Folder Name"
              value={foldername}
              onChange={e => setFoldername(e.target.value)}
            />
          </Modal.Body>
          <Modal.Footer>
            {/* <CustomButton
              lable="Close"
              className="btn-sm"
              onClick={() => setModalShow(false)}
            /> */}
            <CustomButton
              lable="Add"
              className="btn-sm"
              onClick={handleaddFolder}
              disabled={disabled || foldername.trim() === ''}
            />
          </Modal.Footer>
        </Modal>
        <Footer />
      </div>
    </div>
  );
};

export default Caregivers;

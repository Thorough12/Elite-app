/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import Accordion from 'react-bootstrap/Accordion';
import { useParams } from 'react-router-dom';
import useSWR from 'swr';
import AddVideoModal from '../../../../components/common/AddVideoModal';
import CustomButton from '../../../../components/common/CustomButton';
import Footer from '../../../../components/layouts/Footer';
import Header from '../../../../components/layouts/Header';
import Sidebar from '../../../../components/layouts/Sidebar';
import { getApiUrl } from '../../../../config/api';
import { fetcher } from '../../../../hooks/useEmployees';
import { ImagePath } from '../../../../theme/ImagePath';

const ElitUniversityDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data, mutate } = useSWR(
    `${getApiUrl('/agency/course-video/' + id)}`,
    fetcher
  );
  const [currentVideoUrl, setCurrentVideoUrl] = useState<string>('');
  const [showAddVideoModal, setShowAddVideoModal] = useState(false);

  // Set default video (index 0) when data loads
  useEffect(() => {
    if (data?.data?.videos && data.data.videos.length > 0) {
      setCurrentVideoUrl(data.data.videos[0].video_url);
    }
  }, [data]);

  const handleVideoChange = (videoUrl: string) => {
    console.log('Changing video to:', videoUrl);
    setCurrentVideoUrl(videoUrl);
  };

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div
              className="ss-course-details-title"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <h1 className="h2">{data?.data?.course?.course_name}</h1>
                <ul className="meta-info">
                  <li>
                    <span>
                      <img src={ImagePath.clock} alt="clock" />
                    </span>{' '}
                    {data?.data?.course?.total_duration}
                  </li>
                  <li>
                    <span>
                      <img src={ImagePath.youtube} alt="youtube" />
                    </span>
                    {data?.data?.course?.total_videos} Videos
                  </li>
                </ul>
              </div>

              <CustomButton
                lable="Add Video"
                className="btn-sm btn-primary"
                onClick={() => setShowAddVideoModal(true)}
              />
            </div>
            <div className="ss-course-details-row">
              <div className="row">
                <div className="col-lg-9">
                  <div className="ss-course-details-wrap">
                    <div className="ss-course-video ss-course-media">
                      <video
                        width="400"
                        controls
                        autoPlay={false}
                        muted
                        playsInline
                        key={currentVideoUrl} // Force re-render when URL changes
                      >
                        <source src={currentVideoUrl} type="video/mp4" />
                      </video>
                    </div>
                    <div className="ss-course-details-text">
                      <h4>About Course</h4>
                      <p>{data?.data?.course?.course_description}</p>
                    </div>
                  </div>
                </div>
                <div className="col-lg-3">
                  <div className="ss-course-content-sidebar-wrap">
                    <div className="ss-course-content">
                      <div
                        className="ss-course-header"
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '20px',
                        }}
                      >
                        <h4 style={{ margin: 0 }}>Course Content</h4>
                      </div>
                      <div className="ss-course-accordian ss-accordian">
                        <Accordion defaultActiveKey="0">
                          {data?.data?.videos?.map(
                            (video: any, index: number) => {
                              return (
                                <Accordion.Item
                                  eventKey={index.toString()}
                                  key={video.id}
                                >
                                  <Accordion.Header
                                    onClick={() =>
                                      handleVideoChange(video.video_url)
                                    }
                                  >
                                    <div className="ss-accor-heading">
                                      <span className="title">
                                        {video.title}
                                      </span>
                                      <span className="time">
                                        {video.duration}
                                      </span>
                                    </div>
                                  </Accordion.Header>
                                  <Accordion.Body>
                                    {video.description}
                                  </Accordion.Body>
                                </Accordion.Item>
                              );
                            }
                          )}
                        </Accordion>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>

      {/* Add Video Modal */}
      <AddVideoModal
        show={showAddVideoModal}
        onHide={() => setShowAddVideoModal(false)}
        courseId={id || ''}
        mutate={mutate}
      />
    </div>
  );
};

export default ElitUniversityDetails;

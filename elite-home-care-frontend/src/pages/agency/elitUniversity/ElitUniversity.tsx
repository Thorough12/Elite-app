/* eslint-disable @typescript-eslint/no-explicit-any */
import CourseCard from '../../../components/common/CourseCard';
import CustomButton from '../../../components/common/CustomButton';
import DashboardNumberCard from '../../../components/common/DashboardNumberCard';
import Pagination from '../../../components/common/Tables/Pagination';
import Footer from '../../../components/layouts/Footer';
import Header from '../../../components/layouts/Header';
import Sidebar from '../../../components/layouts/Sidebar';

import { useState } from 'react';
import useSWR from 'swr';
import { getApiUrl } from '../../../config/api';
import { fetcher } from '../../../hooks/useEmployees';
import { ImagePath } from '../../../theme/ImagePath';
import AddModal from './AddModal';

const ElitUniversity: React.FC = () => {
  const [modalShow, setModalShow] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const queryParams = new URLSearchParams();
  queryParams.append('page', String(page));
  queryParams.append('page_size', String(pageSize));

  const { data, mutate, isLoading } = useSWR(
    `${getApiUrl('/agency/course')}?${queryParams.toString()}`,
    fetcher
  );

  const { data: courseData } = useSWR(
    `${getApiUrl('/agency/course-video')}`,
    fetcher
  );

  // Pagination handlers
  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(1); // Reset to first page when page size changes
  };

  // Get pagination data from API response
  const pagination = data?.data?.pagination;

  const cardsData = [
    {
      title: 'Certified Caregivers',
      count: courseData?.data?.certified_caregiver || 0,
      description: 'Since last week',
      imageSrc: ImagePath.user_v,
    },
    {
      title: 'Courses',
      count: courseData?.data?.course_count || 0,
      imageSrc: ImagePath.user_v,
    },
    {
      title: 'Popular Courses',
      count: courseData?.data?.popular_count || 0,
      description: 'Since last week',
      imageSrc: ImagePath.user_v,
    },
    {
      title: 'Employees',
      count: courseData?.data?.caregiver_count || 0,
      imageSrc: ImagePath.user_v,
    },
  ];

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-title">
              <h1 className="h3">Elite University</h1>
            </div>
            <div className="grid-4 number-card-row mb-40">
              {cardsData.map((card, index) => (
                <div className="grid-item" key={index}>
                  <DashboardNumberCard {...card} />
                </div>
              ))}
            </div>
            <div className="dashboard-title has-button">
              <h2 className="h3">All Courses</h2>
              <CustomButton
                lable="Add Course"
                onClick={() => setModalShow(true)}
              />
            </div>
            <div className="grid-4 number-card-row mb-40">
              {!isLoading ? (
                data?.data?.courses?.map((course: any, index: number) => (
                  <div className="grid-item" key={index}>
                    <CourseCard
                      title={course?.courses?.course_name}
                      description={course?.courses?.course_description}
                      imageSrc={course?.courses?.banner_url}
                      id={course?.courses?.course_id}
                      caregivers={course?.caregivers}
                    />
                  </div>
                ))
              ) : (
                <div>Loading...</div>
              )}
            </div>

            {/* Pagination Component */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              {!isLoading &&
                data?.data?.courses &&
                data.data.courses.length > 0 && (
                  <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.total_pages}
                    pageSize={pagination.page_size}
                    totalItems={pagination.total_items}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                    showSizeOptions={false}
                  />
                )}
            </div>
            <AddModal
              modalShow={modalShow}
              setModalShow={setModalShow}
              mutate={mutate}
            />
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default ElitUniversity;

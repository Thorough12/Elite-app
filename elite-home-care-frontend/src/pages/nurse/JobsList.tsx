/* eslint-disable @typescript-eslint/no-explicit-any */
import Pagination from '../../components/common/Tables/Pagination';
import Footer from '../../components/layouts/Footer';
import Header from '../../components/layouts/Header';
import Sidebar from '../../components/layouts/Sidebar';

import { useState } from 'react';
import JobCard from '../../components/common/JobCard';
import JobCardSkeleton from '../../components/common/JobCardSkeleton';
import { fetcher, JobItem } from '../../hooks/useJobs';
import { getApiUrl } from '../../config/api';
import useSWR from 'swr';


const JobList: React.FC = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(8);

    const url = getApiUrl(`/agency/job-list?page_size=${pageSize}&page=${currentPage}`);
    const { data, isLoading: isLoading, error } = useSWR(url, fetcher);
    console.log("data", data, isLoading)

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    const handlePageSizeChange = (newPageSize: number) => {
        setPageSize(newPageSize);
        setCurrentPage(1); // Reset to first page when page size changes
    };

    const renderJobs = () => {
        if (isLoading) {
            return Array.from({ length: pageSize }).map((_, index) => (
                <div key={index} className="grid-item">
                    <JobCardSkeleton />
                </div>
            ));
        }

        if (error) {
            return (
                <div className="grid-item col-span-4">
                    <div className="text-center py-4 text-danger">
                        Error loading job listings
                    </div>
                </div>
            );
        }

        if (!data?.data?.jobs || data?.data?.jobs?.length === 0) {
            return (
                <div className="grid-item col-span-4">
                    <div className="text-center py-4 text-muted">
                        No job listings found
                    </div>
                </div>
            );
        }

        return data?.data?.jobs?.map((job: JobItem) => (
            <div key={job?.id} className="grid-item">
                <JobCard
                    job={job}
                    type="viewer"
                />
            </div>
        ));
    };

    return (
        <div className="wrapper">
            <Sidebar />
            <div className="main">
                <Header />
                <main className="content">
                    <div className="container-fluid">
                        <div className="dashboard-title has-button">
                            <div>
                                <h2 className="h3">Job Posting</h2>
                                {!isLoading && data?.data?.pagination && (
                                    <p className="text-muted mb-0">
                                        Showing { data?.data?.jobs.length} of {data?.data?.pagination.total_items} jobs
                                    </p>
                                )}
                            </div>
                        </div>
                        <div className="grid-4 mb-40 job-card-row">{renderJobs()}</div>

                        {/* Pagination Component */}
                        {data?.data?.pagination && data?.data?.pagination.total_pages > 1 && (
                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                                <div className="job-paginationwrap">
                                    <Pagination
                                        currentPage={currentPage}
                                        totalPages={data?.data?.pagination.total_pages}
                                        pageSize={pageSize}
                                        totalItems={data?.data?.pagination.total_items}
                                        onPageChange={handlePageChange}
                                        onPageSizeChange={handlePageSizeChange}
                                        showSizeOptions={false}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </main>
                <Footer />
            </div>
        </div>
    );
};

export default JobList;

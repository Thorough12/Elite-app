import React, { useState } from 'react';
import useSWR from 'swr';
import Pagination from '../../../../components/common/Tables/Pagination';
import RenderActions from '../../../../components/common/Tables/REviewActions';
import Table from '../../../../components/common/Tables/Table';
import TableSkeleton from '../../../../components/common/Tables/TableSkeleton';
import Footer from '../../../../components/layouts/Footer';
import Header from '../../../../components/layouts/Header';
import Sidebar from '../../../../components/layouts/Sidebar';
import { getApiUrl } from '../../../../config/api';
import { get } from '../../../../utils/apiUtils';

const fetcher = async (url: string) => {
  const res = await get(url);
  return res.data;
};

const columns = [
  { key: 'name', header: 'Employee Name' },
  { key: 'role', header: 'Role' },
  { key: 'average_rating', header: 'Rating' },
];

const ReviewList: React.FC = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Use endpoint from config if available, fallback to string
  const url = getApiUrl(`/agency/reviews?page=${page}&page_size=${pageSize}`);

  const { data, mutate, isLoading } = useSWR(url, fetcher);

  const review = data?.data?.emp_review || [];
  const pagination = data?.data?.pagination;

  console.log(review, 'ReviewList data:');

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-left">
              <div className="scheduling-part  table-slime">
                <div className="dashboard-title has-button">
                  <h2>Reviews</h2>
                </div>
                <div className="schedul-wrapper p-0">
                  <div className="pr-table-head pr-for-flex">
                    <h5>Listing</h5>
                  </div>
                  <div className="table-responsive">
                    {isLoading ? (
                      <TableSkeleton columns={columns.length + 1} rows={5} />
                    ) : (
                      <Table
                        columns={columns}
                        data={review}
                        emptyMessage="No reviews available"
                        className="table"
                        actions={row => (
                          <RenderActions
                            row={row}
                            mutate={mutate}
                            onEdit={() => {}}
                          />
                        )}
                      />
                    )}
                  </div>

                  <Pagination
                    currentPage={page}
                    totalPages={pagination?.totalPages || 1}
                    pageSize={pageSize}
                    totalItems={pagination?.totalItems || 1}
                    onPageChange={setPage}
                    onPageSizeChange={(size: number) => {
                      setPageSize(size);
                      setPage(1);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
};
export default ReviewList;

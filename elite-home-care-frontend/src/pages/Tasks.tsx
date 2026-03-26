/* eslint-disable @typescript-eslint/no-explicit-any */
// ...existing code...
import { useState } from 'react';
import useSWR from 'swr';
import Pagination from '../components/common/Tables/Pagination';
import Table from '../components/common/Tables/Table';
import TableError from '../components/common/Tables/TableError';
import TableSkeleton from '../components/common/Tables/TableSkeleton';
import RenderActions from '../components/common/Tables/TaskRender';
import Footer from '../components/layouts/Footer';
import Header from '../components/layouts/Header';
import Sidebar from '../components/layouts/Sidebar';
import { getApiUrl } from '../config/api';
import { fetcher } from '../hooks/useEmployees';

const employeeColumns = [
  { key: 'task_name', header: 'Task Name' },
  { 
    key: 'due_date', 
    header: 'Due Date',
    render: (value: any) => {
      if (!value) return '-';
      const date = new Date(value);
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const year = date.getFullYear();
      return `${month}/${day}/${year}`;
    }
  },
  { key: 'status', header: 'Status' },
  { key: 'description', header: 'Job Description' },
  { key: 'note', header: 'Notes' },
];

export default function Tasks() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const url = getApiUrl(
    `/agency/task-assigned?page=${page}&page_size=${pageSize}`
  );
  const { data: response, error, isLoading, mutate } = useSWR(url, fetcher);

  const tableData = response?.data?.task || [];
  const pagination = response?.data?.pagination;

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-left">
              <div className="scheduling-part table-slime">
                <div className="dashboard-title has-button">
                  <h2>Tasks </h2>
                </div>
                <div className="schedul-wrapper p-0">
                  <div className="pr-table-head pr-for-flex">
                    <h5>Listing</h5>
                  </div>
                  <div className="table-responsive">
                    {isLoading ? (
                      <TableSkeleton
                        columns={employeeColumns.length + 1}
                        rows={6}
                      />
                    ) : error ? (
                      <TableError
                        message="We couldn't load the schedules. Please try again."
                        onRetry={() => {}}
                        illustration="/assets/images/emp.svg"
                        height={300}
                      />
                    ) : (
                      <Table<any>
                        columns={employeeColumns}
                        data={tableData}
                        actions={row => (
                          <RenderActions row={row} mutate={mutate} />
                        )}
                        className="table"
                      />
                    )}
                    <Pagination
                      currentPage={page}
                      totalPages={pagination?.total_pages || 1}
                      pageSize={pagination?.page_size || 5}
                      totalItems={pagination?.total_items || 0}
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
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}

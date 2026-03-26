import React, { useState } from 'react';
import { FiEye } from 'react-icons/fi';
import { LuPencil } from 'react-icons/lu';
import { RiDeleteBin6Line } from 'react-icons/ri';
import Pagination from './common/Tables/Pagination';

import SchedulHeading from './common/SchedulHeading';
import TableSkeleton from './common/Tables/TableSkeleton';

export type Status =
  | 'Completd'
  | 'On Going'
  | 'Cancel'
  | 'Emergency'
  | 'Available';
export type Patient = {
  [key: string]: string | Status | boolean | undefined;
  isAssigned?: boolean;
};

type Column = {
  key: string;
  label: string;
};

type ActionHandlers = {
  onEdit?: (patient: Patient) => void;
  onView?: (patient: Patient) => void;
  onDelete?: (patient: Patient) => void;
  onAssign?: (patient: Patient) => void;
  onReassign?: (patient: Patient) => void;
  onAdd?: (patient: Patient) => void;
};

type PatientsTableProps = {
  data: Patient[];
  columns: Column[];
  headingTitle?: string;
  showDateRange?: boolean;
  showCategorySelect?: boolean;
  showSearch?: boolean;
  startDate?: string;
  endDate?: string;
  selectedCategory?: string;
  onDateRangeChange?: (startDate: string, endDate: string) => void;
  onCategoryChange?: (category: string) => void;
  loading?: boolean;
} & ActionHandlers;

const getStatusClass = (status: string) => {
  switch (status) {
    case 'Accept':
      return 'completd';
    case 'Finished':
      return 'completd';
    case 'Reschedule':
      return 'on_going';
    case 'Ongoing':
      return 'on_going';
    case 'In Progress':
      return 'on_going';
    case 'On Going':
      return 'on_going';
    case 'OpenShift':
      return 'on_going';
    case 'Cancel':
      return 'cancel';
    case 'Paid':
      return 'completd';
    case 'Pending':
      return 'cancel';
    case 'Emergency':
      return 'emergency';
    case 'Available':
      return 'available';
    case 'Certified':
      return 'certified';
    case 'Completed':
      return 'completd';
    case 'Not Started':
      return 'on_going';
    default:
      return '';
  }
};
const Schedul: React.FC<PatientsTableProps> = ({
  data,
  columns,
  headingTitle,
  showDateRange = false,
  showCategorySelect = false,
  showSearch = false,
  startDate = '',
  endDate = '',
  selectedCategory = '',
  onDateRangeChange,
  onCategoryChange,
  onEdit,
  onView,
  onDelete,
  onAssign,
  onReassign,
  onAdd,
  loading = false,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const totalPages = Math.ceil(data.length / rowsPerPage);

  const paginatedData = data.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  return (
    <div className="schedul-wrapper">
      <SchedulHeading
        title={headingTitle || 'Listing'}
        showDateRange={showDateRange}
        showCategorySelect={showCategorySelect}
        startDate={startDate}
        endDate={endDate}
        selectedCategory={selectedCategory}
        onDateRangeChange={onDateRangeChange}
        onCategoryChange={onCategoryChange}
        showSearch={showSearch}
      />
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col.key}>{col.label}</th>
              ))}
              {(onEdit ||
                onView ||
                onDelete ||
                onAssign ||
                onReassign ||
                onAdd) && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length + 1} style={{ padding: 0 }}>
                  <TableSkeleton columns={columns.length + 1} rows={6} />
                </td>
              </tr>
            ) : paginatedData.length > 0 ? (
              paginatedData.map((row, index) => (
                <tr key={index}>
                  {columns.map(col => (
                    <td
                      key={col.key}
                      className={
                        col.key === 'status'
                          ? getStatusClass(String(row[col.key]))
                          : ''
                      }
                    >
                      {col.key === 'status' ? (
                        <span
                          className={`status-badge ${getStatusClass(
                            String(row[col.key])
                          )}`}
                        >
                          {row[col.key]}
                        </span>
                      ) : (
                        String(row[col.key])
                      )}
                    </td>
                  ))}
                  {(onEdit ||
                    onView ||
                    onDelete ||
                    onAssign ||
                    onReassign ||
                    onAdd) && (
                    <td>
                      <ul className="d-flex gap-2 list-unstyled m-0">
                        {onEdit && (
                          <li
                            className="edit"
                            onClick={() => onEdit(row)}
                            style={{ cursor: 'pointer' }}
                          >
                            <LuPencil />
                          </li>
                        )}
                        {onView && (
                          <li
                            className="view"
                            onClick={() => onView(row)}
                            style={{ cursor: 'pointer' }}
                          >
                            <FiEye />
                          </li>
                        )}
                        {onDelete && (
                          <li
                            className="delete"
                            onClick={() => onDelete(row)}
                            style={{ cursor: 'pointer' }}
                          >
                            <RiDeleteBin6Line />
                          </li>
                        )}
                        {onAdd && (
                          <li
                            className="btn-td-action"
                            onClick={() => onAdd(row)}
                            style={{ cursor: 'pointer' }}
                          >
                            Add
                          </li>
                        )}
                        {row.isAssigned === false && onAssign && (
                          <li
                            className="assign"
                            onClick={() => onAssign(row)}
                            style={{ cursor: 'pointer' }}
                          >
                            Assign
                          </li>
                        )}
                        {row.isAssigned === true && onReassign && (
                          <li
                            className="reassign"
                            onClick={() => onReassign(row)}
                            style={{ cursor: 'pointer' }}
                          >
                            Reassign
                          </li>
                        )}
                      </ul>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  style={{
                    textAlign: 'center',
                    color: '#888',
                    fontStyle: 'italic',
                    padding: '32px 0',
                  }}
                >
                  No data found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {data.length > 10 && !loading && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={rowsPerPage}
          totalItems={data.length}
          onPageChange={setCurrentPage}
          onPageSizeChange={size => {
            setRowsPerPage(size);
            setCurrentPage(1);
          }}
        />
      )}
    </div>
  );
};

export default Schedul;

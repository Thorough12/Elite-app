import React, { useState } from 'react';

import SchedulHeading from './common/SchedulHeading';
import TableSkeleton from './common/Tables/TableSkeleton';
import { LuPencil } from 'react-icons/lu';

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
  showMonthSelect?: boolean;
  showCategorySelect?: boolean;
  showSearch?: boolean;
  selectedMonth?: string;
  onMonthChange?: (month: string) => void;
  loading?: boolean;
  onEdit?: any;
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
  showCategorySelect = false,
  showSearch = false,
  loading = false,
  onEdit
}) => {
  const [currentPage] = useState(1);
  const [rowsPerPage] = useState(10);

  const paginatedData = data?.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  return (
    <div className="schedul-wrapper">
      <SchedulHeading
        title={headingTitle || 'Listing'}
        showCategorySelect={showCategorySelect}
        showSearch={showSearch}
      />
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length + 1} style={{ padding: 0 }}>
                  <TableSkeleton columns={columns.length + 1} rows={6} />
                </td>
              </tr>
            ) : paginatedData?.length > 0 ? (
              paginatedData?.map((row, index) => (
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
                      ) : col.key === 'actions' ? (
                        <ul className="d-flex gap-2 list-unstyled m-0">
                          <li
                            className="edit"
                            onClick={() => onEdit && onEdit(row)}
                            style={{ cursor: 'pointer' }}
                          >
                            <LuPencil />
                          </li>
                        </ul>
                      ) : (
                        String(row[col.key] ?? "-")
                      )}
                    </td>
                  ))}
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
    </div>
  );
};

export default Schedul;

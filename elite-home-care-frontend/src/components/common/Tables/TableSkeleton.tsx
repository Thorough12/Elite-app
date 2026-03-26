import "../../../styles/TableSkeleton.css";
import React from "react";

interface TableSkeletonProps {
  columns: number;
  rows?: number;
}

const TableSkeleton: React.FC<TableSkeletonProps> = ({ columns, rows = 6 }) => {
  return (
    <table className="table table-skeleton">
      <thead>
        <tr>
          {Array.from({ length: columns }).map((_, idx) => (
            <th key={idx}>
              <div className="table-skeleton-cell skeleton-header" />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <tr key={rowIdx}>
            {Array.from({ length: columns }).map((_, colIdx) => (
              <td key={colIdx}>
                <div className="table-skeleton-cell" />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default TableSkeleton;

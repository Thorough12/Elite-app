import React from "react";

interface TableErrorProps {
  message?: string;
  onRetry?: () => void;
  illustration?: string;
  height?: number | string;
}

const DEFAULT_ILLUSTRATION = "/assets/images/emp.svg";

const TableError: React.FC<TableErrorProps> = ({
  message = "We couldn't load the data. Please try again.",
  onRetry,
  illustration = DEFAULT_ILLUSTRATION,
  height = 300,
}) => (
  <div className="table-error-state" style={{ minHeight: height }}>
    <img
      src={illustration}
      alt="Error"
      className="error-illustration"
      style={{ userSelect: "none" }}
    />
    <h4>Oops! Something went wrong.</h4>
    <p>{message}</p>
    {onRetry && (
      <button className="retry-btn" onClick={onRetry}>
        Retry
      </button>
    )}
  </div>
);

export default TableError;

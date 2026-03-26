import { GoArrowLeft, GoArrowRight } from 'react-icons/go';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  showSizeOptions?: boolean;
}

const Pagination: React.FC<PaginationProps> = props => {
  const {
    currentPage,
    totalPages,
    pageSize,
    totalItems,
    onPageChange,
    onPageSizeChange,
    showSizeOptions = true,
  } = props;

  const handlePrev = () => {
    if (currentPage > 1) onPageChange(currentPage - 1);
  };
  const handleNext = () => {
    if (currentPage < totalPages) onPageChange(currentPage + 1);
  };
  const handlePageClick = (page: number) => {
    if (page !== currentPage) onPageChange(page);
  };
  const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onPageSizeChange(Number(e.target.value));
  };

  const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="table-pagination">
      {showSizeOptions && (
        <div className="row-show">
          <p>Table row show:</p>
          <select value={pageSize} onChange={handlePageSizeChange}>
            <option value={5}>5</option>
            <option value={8}>8</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
            <option value={20}>20</option>
          </select>
        </div>
      )}

      <div className="results">
        <p>
          Showing <strong>{start}</strong> – <strong>{end}</strong> of{' '}
          <strong>{totalItems}</strong> Results
        </p>

        <ul className="pagination d-flex gap-2 list-unstyled">
          <li
            className={`pagination-arrows${
              currentPage === 1 ? ' disabled' : ''
            }`}
            style={{ cursor: currentPage > 1 ? 'pointer' : 'not-allowed' }}
            onClick={handlePrev}
          >
            <GoArrowLeft />
          </li>
          {Array.from({ length: totalPages }, (_, i) => (
            <li
              key={i}
              className={
                currentPage === i + 1 ? 'active pagination-active' : ''
              }
              style={{ cursor: 'pointer' }}
              onClick={() => handlePageClick(i + 1)}
            >
              {i + 1}
            </li>
          ))}
          <li
            className={`pagination-arrows${
              currentPage === totalPages ? ' disabled' : ''
            }`}
            style={{
              cursor: currentPage < totalPages ? 'pointer' : 'not-allowed',
            }}
            onClick={handleNext}
          >
            <GoArrowRight />
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Pagination;

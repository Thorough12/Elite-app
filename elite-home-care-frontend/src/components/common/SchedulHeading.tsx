import { LuSearch } from 'react-icons/lu';
import { useRef } from 'react';

// const formatDateToDisplay = (dateString: string) => {
//   if (!dateString) return '';
//   const [year, month, day] = dateString.split('-');
//   return `${day}/${month}/${year}`;
// };

interface SchedulHeadingProps {
  title?: string;
  showDateRange?: boolean;
  showCategorySelect?: boolean;
  showSearch?: boolean;
  onDateRangeChange?: (startDate: string, endDate: string) => void;
  onCategoryChange?: (category: string) => void;
  startDate?: string;
  endDate?: string;
  selectedCategory?: string;
}

const categoryArray = ['Category 1', 'Category 2', 'Category 3'];

export default function SchedulHeading({
  title = 'Listing',
  showDateRange = false,
  showCategorySelect = false,
  showSearch = false,
  onDateRangeChange,
  onCategoryChange,
  startDate = '',
  endDate = '',
  selectedCategory = '',
}: SchedulHeadingProps) {
  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);

  const handleStartDateChange = (value: string) => {
    onDateRangeChange?.(value, endDate);
  };

  const handleEndDateChange = (value: string) => {
    onDateRangeChange?.(startDate, value);
  };

  return (
    <div className="pr-table-head pr-for-flex has-search-and-select">
      <h5>{title}</h5>
      <div className="pr-table-dropwrap d-flex align-items-center">
        {showSearch && (
          <div className="pr-table-drop__item pr-table-search__item">
            <div className="reports-search ss-style">
              <form>
                <input
                  type="search"
                  placeholder="Search.."
                  className="form-control"
                />
                <div className="search-icon">
                  <LuSearch />
                </div>
              </form>
            </div>
          </div>
        )}

        {showDateRange && (
          <>
            <div
              className="pr-table-drop__item"
              style={{ position: 'relative' }}
            >
              <label className="form-label">Start Date:</label>

              {/* <input
                type="text"
                className="form-control"
                placeholder="dd/mm/yyyy"
                value={formatDateToDisplay(startDate)}
                readOnly // Prevent manual typing to ensure valid dates
                onClick={() => startDateRef.current?.showPicker()} // Trigger the hidden picker
                style={{ cursor: 'pointer', backgroundColor: '#fff' }}
              /> */}

              <input
                type="date"
                ref={startDateRef}
                onChange={e => handleStartDateChange(e.target.value)}
                value={startDate}
                className="form-control"
                // style={{
                //   position: 'absolute',
                //   visibility: 'hidden',
                //   bottom: 0,
                //   left: '50%',
                //   right: 0,
                //   transform: 'translateX(-50%)',
                // }}
              />
            </div>

            <div
              className="pr-table-drop__item"
              style={{ position: 'relative' }}
            >
              <label className="form-label">End Date:</label>

              {/* <input
                type="text"
                className="form-control"
                placeholder="dd/mm/yyyy"
                value={formatDateToDisplay(endDate)}
                readOnly
                onClick={() => endDateRef.current?.showPicker()}
                style={{ cursor: 'pointer', backgroundColor: '#fff' }}
              /> */}

              <input
                type="date"
                ref={endDateRef}
                onChange={e => handleEndDateChange(e.target.value)}
                value={endDate}
                className="form-control"
                // style={{
                //   position: 'absolute',
                //   visibility: 'hidden',
                //   bottom: 0,
                //   left: 0,
                // }}
              />
            </div>
          </>
        )}

        {showCategorySelect && (
          <div className="pr-table-drop__item">
            <label>Categorize by:</label>
            <select
              value={selectedCategory}
              onChange={e => onCategoryChange?.(e.target.value)}
              className="form-select"
            >
              <option value="">All</option>
              {categoryArray.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}

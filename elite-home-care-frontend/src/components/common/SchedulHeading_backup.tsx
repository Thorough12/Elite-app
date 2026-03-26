import { LuSearch } from 'react-icons/lu';

interface SchedulHeadingProps {
  title?: string;
  showMonthSelect?: boolean;
  showCategorySelect?: boolean;
  showSearch?: boolean;
  onMonthChange?: (month: string) => void;
  selectedMonth?: string;
}

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const categoryArray = ['Category 1', 'Category 2', 'Category 3'];

export default function SchedulHeading({
  title = 'Listing',
  showMonthSelect = false,
  showCategorySelect = false,
  showSearch = false,
  onMonthChange,
  selectedMonth = '',
}: SchedulHeadingProps) {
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
        {showMonthSelect && (
          <div className="pr-table-drop__item">
            <select
              value={selectedMonth}
              onChange={e => onMonthChange?.(e.target.value)}
              className="form-select"
            >
              {months.map(month => (
                <option key={month} value={month}>
                  {month}
                </option>
              ))}
            </select>
          </div>
        )}
        {showCategorySelect && (
          <div className="pr-table-drop__item">
            <label>Categorize by:</label>
            <select
              value={selectedMonth}
              onChange={e => onMonthChange?.(e.target.value)}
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

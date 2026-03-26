import { LuSearch } from "react-icons/lu";

interface FilterProps {
  search: string;
  setSearch: (v: string) => void;
  employmentStatus: string;
  setEmploymentStatus: (v: string) => void;
  category: string;
  setCategory: (v: string) => void;
}

export default function Filter({
  search,
  setSearch,
  employmentStatus,
  setEmploymentStatus,
  category,
  setCategory,
}: FilterProps) {
  return (
    <div className="pr-table-dropwrap d-flex align-items-center">
      <div className="pr-table-drop__item">
        <div className="reports-search ss-style">
          <form>
            <input
              type="search"
              placeholder="Search by name, email or phone number"
              className="form-control"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="search-icon">
              <LuSearch />
            </div>
          </form>
        </div>
      </div>
      <div className="pr-table-drop__item">
        <label>Employment Status:</label>
        <select
          aria-label="Default select example"
          className="form-select"
          value={employmentStatus}
          onChange={(e) => setEmploymentStatus(e.target.value)}
        >
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Prospective">Prospective</option>
        </select>
      </div>
      <div className="pr-table-drop__item">
        <label>Role:</label>
        <select
          aria-label="Default select example"
          className="form-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="All">All</option>
          <option value="2">Scheduler</option>
          <option value="3">Nurse</option>
          <option value="4">Caregiver</option>
        </select>
      </div>
    </div>
  );
}

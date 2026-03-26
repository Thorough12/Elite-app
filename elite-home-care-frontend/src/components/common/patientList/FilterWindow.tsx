import React, { useState } from "react";
import InputField from "../../common/InputField";
import InputDropdown from "../../common/InputDropdown";
import CustomButton from "../../common/CustomButton";
import { IoIosCloseCircle } from "react-icons/io";
import { Country, State, City } from "country-state-city";

interface FilterWindowProps {
  onClose: () => void;
  onFilter?: (filters: {
    search?: string;
    city?: string;
    state?: string;
    country?: string;
    insurance?: string;
    hospitalized_status?: string;
    patient_status?: string;
    // employment_status?: string;
  }) => void;
  onReset?: () => void;
  initialValues?: {
    search?: string;
    city?: string;
    state?: string;
    country?: string;
    insurance?: string;
    hospitalized_status?: string;
    patient_status?: string;
    // employment_status?: string;
  };
}

const FilterWindow: React.FC<FilterWindowProps> = ({
  onClose,
  onFilter,
  onReset,
  initialValues = {},
}) => {
  // State for filter values
  const [search, setSearch] = useState(initialValues.search || "");
  const [countryValue, setCountryValue] = useState(initialValues.country || "");
  const [stateValue, setStateValue] = useState(initialValues.state || "");
  const [city, setCity] = useState(initialValues.city || "");
  const [insurance, setInsurance] = useState(initialValues.insurance || "");
  const [hospitalizedStatus, setHospitalizedStatus] = useState(
    initialValues.hospitalized_status || ""
  );
  const [patientStatus, setPatientStatus] = useState(
    initialValues.patient_status || ""
  );

  // Handle country, state, and city changes with proper dependencies
  const handleCountryChange = (e: React.FormEvent<HTMLSelectElement>) => {
    const newCountry = (e.target as HTMLSelectElement).value;
    setCountryValue(newCountry);
    setStateValue(""); // Reset state
    setCity(""); // Reset city
  };

  const handleStateChange = (e: React.FormEvent<HTMLSelectElement>) => {
    const newState = (e.target as HTMLSelectElement).value;
    setStateValue(newState);
    setCity(""); // Reset city
  };

  const handleCityChange = (e: React.FormEvent<HTMLSelectElement>) => {
    setCity((e.target as HTMLSelectElement).value);
  };

  // Country-state-city dynamic lists
  const countryOptions = Country.getAllCountries().map((c) => ({
    id: c.isoCode,
    name: c.name,
  }));

  const stateOptions = countryValue
    ? State.getStatesOfCountry(countryValue).map((s) => ({
        id: s.isoCode,
        name: s.name,
      }))
    : [];

  const cityOptions =
    countryValue && stateValue
      ? City.getCitiesOfState(countryValue, stateValue).map((ct) => ({
          id: ct.name,
          name: ct.name,
        }))
      : [];

  // Handle filter action
  const handleFilter = () => {
    if (onFilter) {
      const selectedCountry = countryOptions.find(c => c.id === countryValue)?.name || countryValue;
      const selectedState = stateOptions.find(s => s.id === stateValue)?.name || stateValue;

      onFilter({
        search,
        city,
        state: selectedState,
        country: selectedCountry,
        insurance,
        hospitalized_status: hospitalizedStatus,
        patient_status: patientStatus,
      });
    }
  };

  // Handle reset action
  const handleReset = () => {
    setSearch("");
    setCity("");
    setStateValue("");
    setCountryValue("");
    setInsurance("");
    setHospitalizedStatus("");
    setPatientStatus("");

    if (onReset) onReset();
  };

  return (
    <div className="filter-window__wrap">
      <div className="filter-window">
        <div className="filter-window__title">
          <h4>Filters</h4>
          <button className="filter-close" onClick={onClose}>
            <IoIosCloseCircle />
          </button>
        </div>
        <div className="filter-window-form">
          <form>
            <InputField
              type="text"
              placeholder="Enter name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="name"
              name="name"
              label="Name"
              className="form-control no-icon"
            />
            <InputDropdown
              className="form-control no-icon form-select"
              label="Country"
              value={countryValue}
              onChange={handleCountryChange}
              options={countryOptions}
              defaultPlaceholder="Select Country"
            />
            <InputDropdown
              className="form-control no-icon form-select"
              label="State"
              value={stateValue}
              onChange={handleStateChange}
              options={stateOptions}
              defaultPlaceholder="Select State"
              disabled={!countryValue}
            />
            <InputDropdown
              className="form-control no-icon form-select"
              label="City"
              value={city}
              onChange={handleCityChange}
              options={cityOptions}
              defaultPlaceholder="Select City"
              disabled={!stateValue}
            />
            <InputDropdown
              className="form-control no-icon form-select"
              label="Insurance"
              value={insurance}
              onChange={(e) => setInsurance(e.target.value)}
              options={[
                { id: "Insurance", name: "Insurance" },
                { id: "Medicaid", name: "Medicaid" },
                { id: "Medicare", name: "Medicare" },
              ]}
              defaultPlaceholder="Select"
            />
            <InputDropdown
              className="form-control no-icon form-select"
              label="Hospitalization Status"
              value={hospitalizedStatus}
              onChange={(e) => setHospitalizedStatus(e.target.value)}
              options={[
                { id: "Home", name: "Home" },
                { id: "Hospitalized", name: "Hospitalized" },
              ]}
              defaultPlaceholder="Select"
            />
            <InputDropdown
              className="form-control no-icon form-select"
              label="Patient Status"
              value={patientStatus}
              onChange={(e) => setPatientStatus(e.target.value)}
              options={[
                { id: "Active", name: "Active" },
                { id: "Inactive", name: "Inactive" },
                { id: "Prospective", name: "Prospective" },
              ]}
              defaultPlaceholder="Select"
            />
          </form>
        </div>
        <div className="filter-button-wrap">
          <CustomButton
            lable="Filter"
            className="btn-border"
            onClick={handleFilter}
          />
          <CustomButton lable="Reset" onClick={handleReset} />
        </div>
      </div>
      <div className="filter-window-backdrop" onClick={onClose}></div>
    </div>
  );
};

export default FilterWindow;

import { IoIosCloseCircle } from "react-icons/io";
// import InputField from "../InputField";
import CustomButton from "../CustomButton";
import { useState } from "react";

import InputDropdown from "../InputDropdown";
import { Country, State, City } from "country-state-city";

export interface CaregiverFilterValues {
  name?: string;
  email?: string;
  phone?: string;
  role?: number | "";
  city?: string;
  state?: string;
  country?: string;
  employment_status?: string;
}

interface Iprops {
  filterClose: () => void;
  onFilter: (values: CaregiverFilterValues, formattedValues?: CaregiverFilterValues) => void;
  onReset?: () => void;
  initialValues?: CaregiverFilterValues;
}

export default function FilterTalent(props: Iprops) {
  const [values, setValues] = useState<CaregiverFilterValues>(
    props.initialValues || {}
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.FormEvent<HTMLSelectElement>
  ) => {
    const target = e.target as HTMLInputElement | HTMLSelectElement;
    const { name, value } = target;
    setValues((prev) => {
      // If country changes, reset state and city
      if (name === "country") {
        return { ...prev, country: value, state: "", city: "" };
      }
      // If state changes, reset city
      if (name === "state") {
        return { ...prev, state: value, city: "" };
      }
      return { ...prev, [name]: value };
    });
  };

  // Country-state-city dynamic lists
  const countryOptions = Country.getAllCountries().map((c) => ({
    id: c.isoCode,
    name: c.name,
  }));
  const stateOptions = values.country
    ? State.getStatesOfCountry(values.country).map((s) => ({
        id: s.isoCode,
        name: s.name,
      }))
    : [];
  const cityOptions =
    values.country && values.state
      ? City.getCitiesOfState(values.country, values.state).map((ct) => ({
          id: ct.name,
          name: ct.name,
        }))
      : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Create formatted values with full names for API
    const selectedCountry = countryOptions.find(c => c.id === values.country)?.name || values.country;
    const selectedState = stateOptions.find(s => s.id === values.state)?.name || values.state;
    // City is already name based on cityOptions mapping

    const formattedValues = {
      ...values,
      country: selectedCountry,
      state: selectedState
    };

    props.onFilter(values, formattedValues);
    props.filterClose();
  };

  const handleReset = () => {
    setValues({});
    props.onFilter({});
    if (props.onReset) {
      props.onReset();
    }
  };

  return (
    <div className="filter-window__wrap">
      <div className="filter-window">
        <div className="filter-window__title">
          <h4>Filters</h4>
          <button className="filter-close" onClick={props.filterClose}>
            <IoIosCloseCircle />
          </button>
        </div>
        <div className="filter-window-form">
          <form onSubmit={handleSubmit}>
            <InputDropdown
              label="Country"
              id="country"
              name="country"
              options={countryOptions}
              value={values.country || ""}
              onChange={
                handleChange as React.FormEventHandler<HTMLSelectElement>
              }
              className="form-control"
              defaultPlaceholder="Select Country"
            />
            <InputDropdown
              label="State"
              id="state"
              name="state"
              options={stateOptions}
              value={values.state || ""}
              onChange={
                handleChange as React.FormEventHandler<HTMLSelectElement>
              }
              className="form-control"
              defaultPlaceholder="Select State"
              disabled={!values.country}
            />
            <InputDropdown
              label="City"
              id="city"
              name="city"
              options={cityOptions}
              value={values.city || ""}
              onChange={
                handleChange as React.FormEventHandler<HTMLSelectElement>
              }
              className="form-control"
              defaultPlaceholder="Select City"
              disabled={!values.state}
            />
            <div className="filter-button-wrap">
              <CustomButton
                lable="Filter"
                className="btn-border"
                type="submit"
              />
              <CustomButton lable="Reset" onClick={handleReset} type="button" />
            </div>
          </form>
        </div>
      </div>
      <div className="filter-window-backdrop" onClick={props.filterClose}></div>
    </div>
  );
}

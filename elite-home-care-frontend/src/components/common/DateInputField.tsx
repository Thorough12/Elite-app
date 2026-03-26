import React from "react";
import DynamicIcon, { IconSet, IconType } from "./DynamicIcon";

interface DateInputFieldProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
  name: string;
  id: string;
  value: string;
  leftIcon?: { type: IconSet; name: IconType };
  errorMsg?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const DateInputField: React.FC<DateInputFieldProps> = ({
  label,
  name,
  id,
  value,
  placeholder,
  leftIcon = undefined,
  errorMsg = undefined,
  onChange,
  onBlur,
  ...rest
}) => {
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(`Date changed in component: ${name} = ${e.target.value}`);

    // Ensure we're passing a valid date value
    if (e.target.value) {
      // Date inputs return a string in YYYY-MM-DD format
      const dateValue = e.target.value;
      console.log(`Formatted date: ${dateValue}`);

      // Create a new event with the formatted date
      const newEvent = {
        ...e,
        target: {
          ...e.target,
          value: dateValue,
        },
      };

      onChange(newEvent);
    } else {
      onChange(e);
    }
  };

  return (
    <div className="input-outer-wrap">
      <div className="form-group position-relative">
        {label && <label htmlFor={id}>{label}</label>}
        {leftIcon && (
          <div className="input-icon">
            <DynamicIcon
              iconSet={leftIcon.type}
              iconName={leftIcon.name}
              size={20}
              color="#7C7C7C"
            />
          </div>
        )}
        <input
          type="date"
          name={name}
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={handleDateChange}
          onBlur={onBlur}
          className="form-control"
          {...rest}
        />
      </div>
      {errorMsg && <div className="error">{errorMsg}</div>}
    </div>
  );
};

export default DateInputField;

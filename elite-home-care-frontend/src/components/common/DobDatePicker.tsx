/* eslint-disable @typescript-eslint/no-explicit-any */
import DatePicker from "react-datepicker";
import { format as formatDate, parseISO } from "date-fns";
import InputField from "./InputField";
import { FormikProps } from "formik";

interface DobDatePickerProps<T = any> {
  formik: FormikProps<T>;
  name: keyof T & string;
  label: string;
  placeholder?: string;
  maxDateToday?: boolean;
  minDate?: Date;
  maxDate?: Date;
}

function DobDatePicker<T = any>({
  formik,
  name,
  label,
  placeholder = "MM-DD-YYYY",
  maxDateToday = true,
  minDate,
  maxDate,
}: DobDatePickerProps<T>) {
  const fieldValue = (formik.values as any)[name] as string | undefined;

  let selectedDate: Date | null = null;
  if (fieldValue) {
    try {
      selectedDate = parseISO(fieldValue);
      if (isNaN(selectedDate.getTime())) {
        selectedDate = new Date(fieldValue);
      }
    } catch {
      try {
        selectedDate = new Date(fieldValue);
      } catch {
        selectedDate = null;
      }
    }
  }

  const errorMsg =
    (formik.touched as any)[name] && (formik.errors as any)[name]
      ? ((formik.errors as any)[name] as string)
      : undefined;

  const handleChange = (date: Date | null) => {
    const isoValue = date ? formatDate(date, "yyyy-MM-dd") : "";
    formik.setFieldValue(name, isoValue);
    formik.setFieldTouched(name, true, false);
  };

  const effectiveMaxDate = maxDateToday ? new Date() : maxDate;

  return (
    <DatePicker
      selected={selectedDate}
      onChange={handleChange}
      dateFormat="MM-dd-yyyy"
      maxDate={effectiveMaxDate}
      minDate={minDate}
      placeholderText={placeholder}
      name={name}
      onBlur={event => {
        // Ensure Formik marks the correct field as touched on blur
        const syntheticEvent: any = {
          ...event,
          target: {
            ...event.target,
            name,
          },
        };
        formik.handleBlur(syntheticEvent);
      }}
      customInput={
        <InputField
          type="text"
          placeholder={placeholder}
          value={
            selectedDate ? formatDate(selectedDate, "MM-dd-yyyy") : ""
          }
          id={name}
          name={name}
          label={label}
          className={`form-control no-icon ${errorMsg ? "is-invalid" : ""}`}
          errorMsg={errorMsg}
          readOnly
        />
      }
    />
  );
}

export default DobDatePicker;

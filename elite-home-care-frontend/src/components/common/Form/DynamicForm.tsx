/* eslint-disable @typescript-eslint/no-explicit-any */
import { useFormik, FormikHelpers, FormikValues } from "formik";
import InputField from "../InputField";
import InputAutocomplete from "../InputAutocomplete";
import { iconMap } from "../../../theme/Icons";
import CustomButton from "../CustomButton";
import { useState } from "react";
import * as Yup from "yup";
import { IconSet, IconType } from "../DynamicIcon";
import DatePicker from "react-datepicker";
import { format as formatDate, parseISO } from "date-fns";

// Define field configuration interface
interface FieldConfig {
  name: string;
  label: string;
  type: string;
  placeholder: string;
  icon?: string | { type: IconSet; name: IconType };
  onPlaceSelected?: (place: google.maps.places.PlaceResult) => void;
  storePlaceData?: boolean; // Add new property to indicate if we should store complete place data
  disabled?: boolean; // Add disabled property for fields
  maxDateToday?: boolean; // Restrict selectable date to today or earlier
  useDatePicker?: boolean; // Render with react-datepicker for consistent formatting
  dateFormat?: string; // Display format for the date picker
  maxDate?: Date;
  minDate?: Date;
}

// Define TypeScript interface for Google Maps PlaceResult
declare global {
  interface Window {
    google: any;
  }
}

interface DynamicFormProps<T extends FormikValues> {
  initialValues: T;
  validationSchema: Yup.ObjectSchema<any>;
  onSubmit: (values: T, formikHelpers: FormikHelpers<T>) => void | Promise<any>;
  children?:
    | React.ReactNode
    | ((formik: ReturnType<typeof useFormik<T>>) => React.ReactNode);
  submitButtonLabel?: string;
  fields?: FieldConfig[]; // Add fields configuration
}

export default function DynamicForm<T extends FormikValues>({
  initialValues,
  validationSchema,
  onSubmit,
  children,
  submitButtonLabel = "Login",
  fields,
}: DynamicFormProps<T>) {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const formikForm = useFormik<T>({
    initialValues,
    validationSchema,
    onSubmit: async (values, formikHelpers) => {
      setIsSubmitting(true);
      try {
        console.log("Executing onSubmit with values:", values);
        await onSubmit(values, formikHelpers);
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  // Determine if we should use configured fields or default ones
  const hasConfiguredFields = fields && fields.length > 0;
  // Check if the form contains email and password fields (for default fields)
  const hasEmailField = !hasConfiguredFields && "email" in formikForm.values;
  const hasPasswordField =
    !hasConfiguredFields && "password" in formikForm.values;

  // Helper to get icon for a field
  const getIconForField = (fieldConfig: FieldConfig) => {
    if (!fieldConfig.icon) return undefined;
    if (typeof fieldConfig.icon === "string") {
      return iconMap[fieldConfig.icon] || undefined;
    }
    return fieldConfig.icon;
  };

  // Render children with formik if it's a function
  const renderChildren = () => {
    if (typeof children === "function") {
      return children(formikForm);
    }
    return children;
  };

  // Render appropriate field component based on type
  const renderField = (field: FieldConfig) => {
    if (field.type === "autocomplete") {
      return (
        <InputAutocomplete
          key={field.name}
          placeholder={field.placeholder}
          value={formikForm.values[field.name] as string}
          id={field.name}
          name={field.name}
          label={field.label}
          onChange={(
            e: React.ChangeEvent<HTMLInputElement> & {
              target: { placeData?: google.maps.places.PlaceResult };
            }
          ) => {
            // Handle form value change
            formikForm.handleChange(e);

            // If extended event with placeData is available, store it in formik values
            if (e.target.placeData && field.storePlaceData) {
              const placeObj = e.target.placeData;

              // Extract useful components from the place object
              const addressComponents = placeObj.address_components || [];
              const placeId = placeObj.place_id;
              const geometry = placeObj.geometry;

              // Create a structure with formatted address parts
              const placeDetails = {
                placeId,
                formattedAddress: placeObj.formatted_address,
                lat: geometry?.location?.lat(),
                lng: geometry?.location?.lng(),
                streetNumber: "",
                route: "",
                locality: "",
                administrativeAreaLevel1: "",
                administrativeAreaLevel2: "",
                country: "",
                postalCode: "",
              };

              // Extract address components by type
              addressComponents.forEach((component) => {
                const types = component.types;
                if (types.includes("street_number")) {
                  placeDetails.streetNumber = component.long_name;
                } else if (types.includes("route")) {
                  placeDetails.route = component.long_name;
                } else if (types.includes("locality")) {
                  placeDetails.locality = component.long_name;
                } else if (types.includes("administrative_area_level_1")) {
                  placeDetails.administrativeAreaLevel1 = component.long_name;
                } else if (types.includes("administrative_area_level_2")) {
                  placeDetails.administrativeAreaLevel2 = component.long_name;
                } else if (types.includes("country")) {
                  placeDetails.country = component.long_name;
                } else if (types.includes("postal_code")) {
                  placeDetails.postalCode = component.long_name;
                }
              });

              // Set the place details in formik values
              formikForm.setFieldValue(`${field.name}_details`, placeDetails);
            }
          }}
          onBlur={formikForm.handleBlur}
          leftIcon={getIconForField(field)}
          onPlaceSelected={field.onPlaceSelected}
          storePlaceData={field.storePlaceData}
          errorMsg={
            (formikForm.touched[field.name] &&
              (formikForm.errors[field.name] as string)) ||
            undefined
          }
          disabled={field.disabled}
        />
      );
    }

    // If the field is a number, set min=0 to prevent negative values
    const inputProps: any = {
      // key prop removed from here - will be passed directly
      type: field.type,
      placeholder: field.placeholder,
      value: formikForm.values[field.name] as string,
      id: field.name,
      name: field.name,
      label: field.label,
      onChange: formikForm.handleChange,
      onBlur: formikForm.handleBlur,
      leftIcon: getIconForField(field),
      errorMsg:
        (formikForm.touched[field.name] &&
          (formikForm.errors[field.name] as string)) ||
        undefined,
      disabled: field.disabled,
    };
    if (field.type === "date" && field.useDatePicker) {
      const leftIcon = getIconForField(field);
      const errorMsg =
        (formikForm.touched[field.name] &&
          (formikForm.errors[field.name] as string)) ||
        undefined;

      const fieldValue = formikForm.values[field.name];
      let selectedDate: Date | null = null;
      if (fieldValue instanceof Date) {
        selectedDate = fieldValue;
      } else if (typeof fieldValue === "string" && fieldValue) {
        selectedDate = parseISO(fieldValue);
      }

      return (
        <DatePicker
          key={field.name}
          selected={selectedDate}
          onChange={(date: Date | null) => {
            const isoValue = date ? formatDate(date, "yyyy-MM-dd") : "";
            formikForm.setFieldValue(field.name, isoValue);
          }}
          dateFormat={field.dateFormat || "MM/dd/yyyy"}
          maxDate={field.maxDateToday ? new Date() : field.maxDate}
          minDate={field.minDate}
          placeholderText={field.placeholder}
          name={field.name}
          onBlur={formikForm.handleBlur}
          customInput={
            <InputField
              type="text"
              placeholder={field.placeholder}
              value={
                selectedDate
                  ? formatDate(
                      selectedDate,
                      field.dateFormat || "MM/dd/yyyy"
                    )
                  : ""
              }
              id={field.name}
              name={field.name}
              label={field.label}
              leftIcon={leftIcon}
              errorMsg={errorMsg}
              readOnly
            />
          }
        />
      );
    }

    if (field.type === "number") {
      inputProps.min = 0;
    }
    if (field.maxDateToday) {
      inputProps.max = new Date().toISOString().split("T")[0];
    }
    // Pass key directly, not through spreading
    return <InputField key={field.name} {...inputProps} />;
  };

  return (
    <form onSubmit={formikForm.handleSubmit}>
      {/* Render configured fields if provided */}
      {hasConfiguredFields && fields?.map((field) => renderField(field))}

      {/* Default fields if no configuration provided */}
      {hasEmailField && (
        <InputField
          type="email"
          placeholder="Enter email address"
          value={formikForm.values.email as string}
          id="email"
          name="email"
          label="Email Address"
          onChange={formikForm.handleChange}
          onBlur={formikForm.handleBlur}
          leftIcon={iconMap.mail}
          errorMsg={
            (formikForm.touched.email && (formikForm.errors.email as string)) ||
            undefined
          }
        />
      )}

      {hasPasswordField && (
        <InputField
          type="password"
          placeholder="Enter password"
          value={formikForm.values.password as string}
          id="password"
          name="password"
          label="Password"
          onChange={formikForm.handleChange}
          onBlur={formikForm.handleBlur}
          leftIcon={iconMap.lock}
          errorMsg={
            (formikForm.touched.password &&
              (formikForm.errors.password as string)) ||
            undefined
          }
        />
      )}

      {renderChildren()}

      <CustomButton lable={submitButtonLabel} isSubmitting={isSubmitting} />
    </form>
  );
}

/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import InputField from "./common/InputField";
import { Form } from "react-bootstrap";

interface DynamicFormSectionProps {
  sectionTitle: string;
  sectionData: Record<string, any>;
  onChange: (
    sectionTitle: string,
    fieldName: string,
    value: string,
    subCategory?: string
  ) => void;
}

const DynamicFormSection: React.FC<DynamicFormSectionProps> = ({
  sectionTitle,
  sectionData,
  onChange,
}) => {
  // Check if this is a nested section (like Check Services Needed)
  const isNestedSection = Object.values(sectionData).some(
    (value) => typeof value === "object" && value !== null && !("type" in value)
  );

  if (isNestedSection) {
    // Handle nested sections like "Check Services Needed"
    return (
      <div className="form-single-card">
        <h4>{sectionTitle}</h4>
        <div className="form-content p-4">
          {Object.entries(sectionData).map(([subCategory, fields]) => {
            // If the current field is a direct field, not a subcategory, skip it in this rendering mode
            if (fields && typeof fields === "object" && "type" in fields)
              return null;

            return (
              <div key={subCategory} className="mt-4">
                <h5>{subCategory}</h5>
                <div className="row">
                  {Object.entries(fields as Record<string, any>).map(
                    ([fieldName, fieldData]) => {
                      if (fieldData.type === "checkbox") {
                        return (
                          <div key={fieldName} className="col-lg-6">
                            <div className="form-check form-check-inline">
                              <Form.Check
                                inline
                                label={fieldName}
                                name={`${subCategory}-${fieldName}`}
                                type="checkbox"
                                id={`${subCategory}-${fieldName}`}
                                checked={String(fieldData.value) === "true"}
                                onChange={(e) => {
                                  onChange(
                                    sectionTitle,
                                    fieldName,
                                    e.target.checked ? "true" : "",
                                    subCategory
                                  );
                                }}
                              />
                            </div>
                          </div>
                        );
                      } else if (fieldName.includes("Other")) {
                        return (
                          <div key={fieldName} className="col-12 mt-2">
                            <InputField
                              type="text"
                              placeholder={`Enter ${fieldName}`}
                              value={String(fieldData.value || "")}
                              id={`${subCategory}-${fieldName}`}
                              name={`${subCategory}-${fieldName}`}
                              label={fieldName}
                              className="form-control no-icon"
                              onChange={(e) => {
                                onChange(
                                  sectionTitle,
                                  fieldName,
                                  e.target.value,
                                  subCategory
                                );
                              }}
                            />
                          </div>
                        );
                      }
                      return null;
                    }
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Handle regular sections
  return (
    <div className="form-single-card">
      <h4>{sectionTitle}</h4>
      <div className="form-content p-4">
        <div className="row">
          {Object.entries(sectionData).map(([fieldName, fieldData]) => {
            // Skip nested fields that would be handled in the other branch
            if (
              fieldData &&
              typeof fieldData === "object" &&
              !("type" in fieldData)
            )
              return null;

            return (
              <div
                key={fieldName}
                className={fieldName === "Address" ? "col-lg-12" : "col-lg-6"}
              >
                {fieldData.type === "text" ? (
                  fieldName === "Address" ? (
                    <div className="form-group">
                      <label htmlFor={fieldName}>{fieldName}</label>
                      <textarea
                        id={fieldName}
                        name={fieldName}
                        placeholder={`Enter ${fieldName.toLowerCase()}`}
                        value={String(fieldData.value || "")}
                        onChange={(e) => {
                          onChange(sectionTitle, fieldName, e.target.value);
                        }}
                      />
                    </div>
                  ) : (
                    <InputField
                      type={
                        fieldName.toLowerCase().includes("date")
                          ? "date"
                          : fieldName.toLowerCase().includes("time")
                          ? "time"
                          : fieldName.toLowerCase().includes("phone")
                          ? "tel"
                          : "text"
                      }
                      placeholder={`Enter ${fieldName.toLowerCase()}`}
                      value={String(fieldData.value || "")}
                      id={fieldName}
                      name={fieldName}
                      label={fieldName}
                      className="form-control no-icon"
                      onChange={(e) => {
                        onChange(sectionTitle, fieldName, e.target.value);
                      }}
                    />
                  )
                ) : fieldData.type === "checkbox" ? (
                  <div className="form-check form-check-inline">
                    <Form.Check
                      label={fieldName}
                      name={fieldName}
                      type="checkbox"
                      id={fieldName}
                      checked={String(fieldData.value) === "true"}
                      onChange={(e) => {
                        onChange(
                          sectionTitle,
                          fieldName,
                          e.target.checked ? "true" : ""
                        );
                      }}
                    />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DynamicFormSection;

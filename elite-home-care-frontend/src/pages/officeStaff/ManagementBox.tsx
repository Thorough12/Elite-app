/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import { useNavigate, useSearchParams } from "react-router-dom";
import Footer from "../../components/layouts/Footer";
import Header from "../../components/layouts/Header";
import Sidebar from "../../components/layouts/Sidebar";
import { getApiUrl } from "../../config/api";
import { get, post } from "../../utils/apiUtils";
import { useEffect, useState } from "react";
import DynamicFormSection from "../../components/DynamicFormSection";
import "../../styles/managementBox.css";

interface FormData {
  form_title?: string;
  form_id?: string;
  user_id: string;
  form_field_id: string;
  form_with_fields: {
    [section: string]: {
      [field: string]:
        | {
            type: string;
            value: string;
          }
        | {
            [subField: string]: {
              type: string;
              value: string;
            };
          };
    };
  };
}

function ManagementBox() {
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [filling, setFilling] = useState<string>("client");
  const [clients, setClients] = useState<any>([]);
  const [caregivers, setCaregivers] = useState<any>([]);
  const [user, setUser] = useState<string>("");

  const navigate = useNavigate();

  // State to hold form details fetched from the API
  const [formDetails, setFormDetails] = useState<FormData | null>(null);
  // Extract ID from URL query parameters
  const [searchParams] = useSearchParams();

  // Get ID from either query parameter or path parameter
  const queryParamId = searchParams.get("id");

  const getFormDetails = async () => {
    setLoading(true);
    const url = getApiUrl(`/agency/compliance-form/${queryParamId}`);
    const data = await get(url);
    setFormDetails(data?.data?.data);
    setLoading(false);
  };

  const handleFieldChange = (
    sectionTitle: string,
    fieldName: string,
    value: string,
    subCategory?: string
  ) => {
    if (!formDetails) return;

    setFormDetails((prevFormDetails) => {
      if (!prevFormDetails) return null;

      const updatedFormDetails = { ...prevFormDetails };

      if (subCategory) {
        // Handle nested fields (e.g., Check Services Needed)
        updatedFormDetails.form_with_fields = {
          ...updatedFormDetails.form_with_fields,
          [sectionTitle]: {
            ...updatedFormDetails.form_with_fields[sectionTitle],
            [subCategory]: {
              ...(updatedFormDetails.form_with_fields[sectionTitle] as any)[
                subCategory
              ],
              [fieldName]: {
                ...(updatedFormDetails.form_with_fields[sectionTitle] as any)[
                  subCategory
                ][fieldName],
                value,
              },
            },
          },
        };
      } else {
        // Handle regular fields
        updatedFormDetails.form_with_fields = {
          ...updatedFormDetails.form_with_fields,
          [sectionTitle]: {
            ...updatedFormDetails.form_with_fields[sectionTitle],
            [fieldName]: {
              ...(updatedFormDetails.form_with_fields[sectionTitle] as any)[
                fieldName
              ],
              value,
            },
          },
        };
      }

      return updatedFormDetails;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formDetails) return;

    formDetails["user_id"] = user;

    delete formDetails["form_id"];
    delete formDetails["form_title"];

    setSubmitting(true);
    try {
      const url = getApiUrl(`/agency/submit-form`);
      await post(url, formDetails);
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setSubmitting(false);
      navigate("/complaince-management");
    }
  };

  useEffect(() => {
    getFormDetails();
  }, []);

  const users = async () => {
    setLoading(true);
    const url = getApiUrl(`/agency/user-list`);
    const data = await get(url);
    setLoading(false);
    setCaregivers(data?.data?.data?.caregivers || []);
    setClients(data?.data?.data?.clients || []);
  };

  useEffect(() => {
    users();
  }, []);

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />

        <main className="content">
          <div className="container-fluid">
            <div className="dashboard-left">
              {loading ? (
                <div className="loading">Loading...</div>
              ) : !formDetails ||
                !formDetails.form_with_fields ||
                Object.keys(formDetails.form_with_fields).length === 0 ? (
                <div className="loading">
                  Form Fields are not available yet.
                </div>
              ) : (
                <div className="complain-wrapper">
                  <h3>Compliance Management</h3>
                  <div className="row p-3">
                    <div className="col">
                      <div className="form-group mb-4">
                        <label htmlFor="type">Filling For</label>
                        <div className="d-flex gap-3 mt-3">
                          <div className="radio-label d-flex gap-2">
                            <input
                              type="radio"
                              id="type1"
                              name="type"
                              value="client"
                              checked={filling === "client"}
                              className="form-check-input"
                              onChange={(e) => setFilling(e.target.value)}
                            />
                            <label htmlFor="type1">Client</label>
                          </div>
                          <div className="radio-label d-flex gap-2">
                            <input
                              type="radio"
                              id="type2"
                              name="type"
                              value="caregiver"
                              checked={filling === "caregiver"}
                              className="form-check-input"
                              onChange={(e) => setFilling(e.target.value)}
                            />
                            <label htmlFor="type2">Caregiver</label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col">
                      <div className="form-group mb-4">
                        <label htmlFor="user">
                          Select{" "}
                          {filling.charAt(0).toUpperCase() + filling.slice(1)}
                        </label>
                        <select
                          name="user"
                          className="form-select"
                          onChange={(e) => setUser(e.target.value)}
                          style={{ padding: "20px" }}
                        >
                          <option
                            value=""
                            selected
                            disabled
                            style={{ padding: "20px" }}
                          >
                            Choose{" "}
                            {filling.charAt(0).toUpperCase() + filling.slice(1)}
                          </option>
                          {filling === "client"
                            ? clients.map((client: any) => (
                                <option
                                  key={client.id}
                                  value={client.id}
                                  style={{ padding: "20px" }}
                                >
                                  {client.name}
                                </option>
                              ))
                            : caregivers.map((caregiver: any) => (
                                <option
                                  key={caregiver.id}
                                  value={caregiver.id}
                                  style={{ padding: "20px" }}
                                >
                                  {caregiver.name}
                                </option>
                              ))}
                        </select>
                      </div>
                    </div>
                  </div>
                  <form onSubmit={handleSubmit}>
                    {Object.entries(formDetails.form_with_fields).map(
                      ([sectionTitle, sectionData]) => (
                        <DynamicFormSection
                          key={sectionTitle}
                          sectionTitle={sectionTitle}
                          sectionData={sectionData}
                          onChange={handleFieldChange}
                        />
                      )
                    )}
                    <div
                      className="form-actions mt-4"
                      style={{ textAlign: "end" }}
                    >
                      <button
                        type="submit"
                        className="btn btn-primary btn-lg button"
                        disabled={submitting}
                      >
                        {submitting ? "Submitting..." : "Save & Share"}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default ManagementBox;

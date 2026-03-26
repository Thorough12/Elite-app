import React, { useState } from "react";
import { Modal } from "react-bootstrap";
import { useFormik } from "formik";
import * as Yup from "yup";
import { patch } from "../../utils/apiUtils";
import { getApiUrl } from "../../config/api";
import InputField from "./InputField";
import CustomButton from "./CustomButton";
import toast from "react-hot-toast";

interface FormData {
  title: string;
  upload_for: string;
  frequency: string;
}

interface EditFormModalProps {
  show: boolean;
  onHide: () => void;
  formId: string;
  initialData: FormData;
  onSuccess?: () => void;
}

const validationSchema = Yup.object({
  title: Yup.string().required("Title is required"),
  upload_for: Yup.string().required("Upload for is required"),
  frequency: Yup.string().required("Frequency is required"),
});

const EditFormModal: React.FC<EditFormModalProps> = ({
  show,
  onHide,
  formId,
  initialData,
  onSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formik = useFormik<FormData>({
    initialValues: initialData,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        const response = await patch(
          getApiUrl(`/agency/upload-form/${formId}`),
          values
        );

        if (response.isSuccess) {
          if (onSuccess) {
            onSuccess();
          }
          onHide();
        }
      } catch (error) {
        console.error("Error updating form:", error);
        toast.error("An error occurred while updating the form");
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <h3>Edit Form</h3>
      </Modal.Header>
      <Modal.Body>
        <div className="modal-body-w">
          <form onSubmit={formik.handleSubmit}>
            <div className="row">
              <div className="col-md-12">
                <InputField
                  type="text"
                  placeholder="Enter form title"
                  value={formik.values.title}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  id="title"
                  name="title"
                  label="Title"
                  className="form-control no-icon"
                  errorMsg={
                    formik.touched.title && formik.errors.title
                      ? String(formik.errors.title)
                      : undefined
                  }
                />
              </div>
              <div className="col-md-12">
                <div className="form-group position-relative">
                  <label htmlFor="upload_for">Upload For</label>
                  <select
                    style={{ padding: "20px" }}
                    id="upload_for"
                    name="upload_for"
                    value={formik.values.upload_for}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={`form-select ${
                      formik.touched.upload_for && formik.errors.upload_for
                        ? "is-invalid"
                        : ""
                    }`}
                  >
                    <option value="">Select Upload For</option>
                    <option value="caregiver">Caregiver</option>
                    <option value="client">Client</option>
                  </select>
                  {formik.touched.upload_for && formik.errors.upload_for && (
                    <div className="error-msg">{formik.errors.upload_for}</div>
                  )}
                </div>
              </div>
              <div className="col-md-12">
                <InputField
                  type="text"
                  placeholder="Enter frequency in days"
                  value={formik.values.frequency}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  id="frequency"
                  name="frequency"
                  label="Frequency (days)"
                  className="form-control no-icon"
                  errorMsg={
                    formik.touched.frequency && formik.errors.frequency
                      ? String(formik.errors.frequency)
                      : undefined
                  }
                />
              </div>
            </div>
            <div className="mt-4">
              <CustomButton
                lable="Update Form"
                type="submit"
                isSubmitting={isSubmitting}
                className="w-100"
              />
            </div>
          </form>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default EditFormModal;

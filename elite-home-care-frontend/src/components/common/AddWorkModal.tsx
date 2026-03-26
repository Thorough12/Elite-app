/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { Modal } from "react-bootstrap";
import InputField from "./InputField";
import CustomButton from "./CustomButton";

interface AddWorkModalProps {
  show: boolean;
  onHide: () => void;
  formik: any;
  allEmployee: Array<{ name: string; id: string }>;
}

// Get today's date in YYYY-MM-DD format
const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const AddWorkModal: React.FC<AddWorkModalProps> = ({
  show,
  onHide,
  formik,
  allEmployee,
}) => (
  <Modal show={show} onHide={onHide} centered>
    <Modal.Header closeButton>
      <h3>Add Work</h3>
    </Modal.Header>
    <Modal.Body>
      <div className="modal-row modal-form-wrap">
        <form onSubmit={formik.handleSubmit}>
          <div className="row">
            <div className="col-md-6">
              <InputField
                type="text"
                placeholder="Enter title"
                id="title"
                name="title"
                label="Title"
                className="form-control no-icon"
                value={formik.values.title}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                errorMsg={
                  formik.touched.title && formik.errors.title
                    ? formik.errors.title
                    : undefined
                }
              />
            </div>
            <div className="col-md-6">
              <div className="form-group">
                <label htmlFor="priority">Priority</label>
                <select
                  id="priority"
                  name="priority"
                  className="form-select no-icon"
                  value={formik.values.priority}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
                {formik.touched.priority && formik.errors.priority && (
                  <span className="text-danger">{formik.errors.priority}</span>
                )}
              </div>
            </div>
            <div className="col-md-12">
              <InputField
                type="text"
                placeholder="Enter description"
                id="description"
                name="description"
                label="Description"
                className="form-control no-icon"
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                errorMsg={
                  formik.touched.description && formik.errors.description
                    ? formik.errors.description
                    : undefined
                }
              />
            </div>
            <div className="col-md-6">
              <div className="form-group">
                <label htmlFor="assigned_to">Assigned To</label>
                <select
                  id="assigned_to"
                  name="assigned_to"
                  className="form-select no-icon"
                  value={formik.values.assigned_to}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                >
                  <option value="" disabled>
                    Choose One
                  </option>
                  {allEmployee &&
                    Array.isArray(allEmployee) &&
                    allEmployee.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.name}
                      </option>
                    ))}
                </select>
                {formik.touched.assigned_to && formik.errors.assigned_to && (
                  <span className="text-danger">
                    {formik.errors.assigned_to}
                  </span>
                )}
              </div>
            </div>
            <div className="col-md-6">
              <InputField
                type="date"
                placeholder="Select due date"
                id="due_date"
                name="due_date"
                label="Due Date"
                className="form-control no-icon"
                value={formik.values.due_date}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                min={getTodayDate()}
                errorMsg={
                  formik.touched.due_date && formik.errors.due_date
                    ? formik.errors.due_date
                    : undefined
                }
              />
            </div>
          </div>
          <div className="button-group mt-4 d-flex justify-content-end">
            <CustomButton
              lable={formik.isSubmitting ? "Adding..." : "Add"}
              className="w-100"
              type="submit"
              disabled={formik.isSubmitting}
            />
          </div>
        </form>
      </div>
    </Modal.Body>
  </Modal>
);

export default AddWorkModal;

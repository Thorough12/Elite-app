/* eslint-disable @typescript-eslint/no-explicit-any */
import { Modal } from "react-bootstrap";
import { useFormik } from "formik";
import { taskEditSchema } from "../../../validations/task";
import InputField from "../InputField";
import CustomButton from "../CustomButton";
import { ENDPOINTS, getApiUrl } from "../../../config/api";
import { patch } from "../../../utils/apiUtils";

interface EditWorkModalProps {
  showModal: boolean;
  handleClose: () => void;
  data?: any;
  mutate: () => void;
  allEmployee: Array<{ name: string; id: string }>;
}

export default function EditWorkModal({
  showModal,
  handleClose,
  data,
  mutate,
  allEmployee,
}: EditWorkModalProps) {
  const formik = useFormik({
    initialValues: {
      title: data?.task_name || "",
      description: data?.description || "",
      assigned_to: data?.assigned_to || "",
      due_date: data?.due_date || "",
      priority: data?.priority || "Low",
      status: data?.status,
    },
    validationSchema: taskEditSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const res = await patch(
          getApiUrl(ENDPOINTS.AGENCY.TASKS) + `/${data.id}`,
          values
        );

        if (res.isSuccess) {
          handleClose();
          mutate();
        }
      } catch (error) {
        console.error("Error updating task:", error);
      } finally {
        setSubmitting(false);
      }
    },
    enableReinitialize: true,
  });

  return (
    <Modal show={showModal} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <h3>Edit Task</h3>
      </Modal.Header>
      <Modal.Body>
        <div className="modal-body-w">
          <form onSubmit={formik.handleSubmit}>
            <div className="row">
              <div className="col-md-12">
                <InputField
                  type="text"
                  placeholder="Enter task title"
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
                <InputField
                  type="text"
                  placeholder="Enter task description"
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  id="description"
                  name="description"
                  label="Description"
                  className="form-control no-icon"
                  errorMsg={
                    formik.touched.description && formik.errors.description
                      ? String(formik.errors.description)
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
                    className="form-select"
                    value={formik.values.priority}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                  {formik.touched.priority && formik.errors.priority && (
                    <div className="error-msg">
                      {String(formik.errors.priority)}
                    </div>
                  )}
                </div>
              </div>
              <div className="col-md-6">
                <div className="form-group">
                  <label htmlFor="status">Status</label>
                  <select
                    id="status"
                    name="status"
                    className="form-select"
                    value={formik.values.status}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                  {formik.touched.status && formik.errors.status && (
                    <div className="error-msg">
                      {String(formik.errors.status)}
                    </div>
                  )}
                </div>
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
                      {String(formik.errors.assigned_to)}
                    </span>
                  )}
                </div>
              </div>
              <div className="col-md-6">
                <InputField
                  type="date"
                  value={formik.values.due_date}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  id="due_date"
                  name="due_date"
                  label="Due Date"
                  className="form-control no-icon"
                  errorMsg={
                    formik.touched.due_date && formik.errors.due_date
                      ? String(formik.errors.due_date)
                      : undefined
                  }
                />
              </div>
            </div>
            <div className="mt-4">
              <CustomButton
                lable="Update Task"
                type="submit"
                isSubmitting={formik.isSubmitting}
                className="w-100"
              />
            </div>
          </form>
        </div>
      </Modal.Body>
    </Modal>
  );
}

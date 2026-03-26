import * as yup from "yup";

export const taskSchema = yup.object().shape({
  title: yup.string().required("Title is required"),
  description: yup.string().required("Description is required"),
  assigned_to: yup.string().required("Must assign to an employee"),
  due_date: yup
    .date()
    .required("Due date is required")
    .min(
      new Date(Date.now() + 24 * 60 * 60 * 1000),
      "Due date must be in the future"
    ),
  priority: yup
    .string()
    .oneOf(["Low", "Medium", "High"], "Priority must be Low, Medium, or High")
    .required("Priority is required"),
});

export const taskEditSchema = yup.object().shape({
  title: yup.string().required("Title is required"),
  description: yup.string().required("Description is required"),
  due_date: yup
    .date()
    .required("Due date is required")
    .min(
      new Date(Date.now() + 24 * 60 * 60 * 1000),
      "Due date must be in the future"
    ),
  priority: yup
    .string()
    .oneOf(["Low", "Medium", "High"], "Priority must be Low, Medium, or High")
    .required("Priority is required"),
});

export type TaskFormValues = yup.InferType<typeof taskSchema>;

import * as Yup from "yup";

export const updateProfileFields = [
  {
    name: "firstName",
    type: "text",
    placeholder: "Enter first name",
    label: "First Name",
    icon: "user",
  },
  {
    name: "lastName",
    type: "text",
    placeholder: "Enter last name",
    label: "Last Name",
    icon: "user",
  },
  {
    name: "email",
    type: "email",
    placeholder: "Enter email address",
    label: "Email Address",
    icon: "mail",
  },
  {
    name: "phoneNo",
    type: "tel",
    placeholder: "Enter phone number",
    label: "Phone Number",
    icon: "phone",
  },
  {
    name: "role",
    type: "text",
    placeholder: "Enter role",
    label: "Role",
    icon: "user",
  },
];

export const updateProfileInitialValues = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNo: "",
  role: "",
};

export const updateProfileSchema = Yup.object().shape({
  firstName: Yup.string().required("First name is required"),
  lastName: Yup.string().required("Last name is required"),
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
  phoneNo: Yup.string().required("Phone number is required"),
  role: Yup.string().required("Role is required"),
});

export const changePasswordFields = [
  {
    name: "currentPassword",
    type: "password",
    placeholder: "Enter current password",
    label: "Current Password",
    icon: "lock",
  },
  {
    name: "newPassword",
    type: "password",
    placeholder: "Enter new password",
    label: "New Password",
    icon: "lock",
  },
  {
    name: "confirmPassword",
    type: "password",
    placeholder: "Confirm new password",
    label: "Password Confirmation",
    icon: "lock",
  },
];

export const changePasswordInitialValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export const changePasswordSchema = Yup.object().shape({
  currentPassword: Yup.string().required("Current password is required"),
  newPassword: Yup.string()
    .required("New password is required")
    .min(6, "New password must be at least 6 characters"),
  confirmPassword: Yup.string()
    .required("Password confirmation is required")
    .oneOf([Yup.ref("newPassword")], "Passwords do not match"),
});

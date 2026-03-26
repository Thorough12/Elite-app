import DynamicForm from "./common/Form/DynamicForm";
import {
  updateProfileFields,
  updateProfileInitialValues,
  updateProfileSchema,
} from "../FormFields/profileFields";
import { ENDPOINTS, getApiUrl } from "../config/api";
import { patch } from "../utils/apiUtils";
import useAuthStore from "../stores/useAuthStore";

function UpdateProfileTab() {
  const { user, updateUser } = useAuthStore();

  // Prepare initial values from user
  const initialValues = {
    ...updateProfileInitialValues,
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    role: user?.role || "",
    phoneNo: user?.phoneNumber || "",
  };

  const updatedFields = updateProfileFields.map((field) =>
    field.name === "role"
      ? { ...field, disabled: true }
      : field.name === "email"
      ? { ...field, disabled: true }
      : field
  );

  const handleSubmit = async (values: typeof initialValues) => {
    try {
      // Only send the fields present in the form
      const payload = {
        first_name: values.firstName,
        last_name: values.lastName,
        email: values.email,
        phone: values.phoneNo,
      };

      const response = await patch(
        getApiUrl(ENDPOINTS.USER.UPDATE_PROFILE),
        payload
      );

      if (response.isSuccess) {
        // Update the user in the store
        updateUser({
          ...user,
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          phoneNumber: values.phoneNo,
        });
      }
    } catch (error) {
      console.error("Error updating profile", error);
    }
  };

  return (
    <div className="update-profile-w">
      <DynamicForm
        initialValues={initialValues}
        validationSchema={updateProfileSchema}
        onSubmit={handleSubmit}
        submitButtonLabel="Save Changes"
        fields={updatedFields}
      />
    </div>
  );
}

export default UpdateProfileTab;

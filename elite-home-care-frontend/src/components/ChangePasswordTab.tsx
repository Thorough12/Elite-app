import DynamicForm from "./common/Form/DynamicForm";
import {
  changePasswordFields,
  changePasswordInitialValues,
  changePasswordSchema,
} from "../FormFields/profileFields";
import { ENDPOINTS, getApiUrl } from "../config/api";
import { post } from "../utils/apiUtils";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../stores/useAuthStore";

function ChangePasswordTab() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  const handleSubmit = async (values: typeof changePasswordInitialValues) => {
    try {
      const payload = {
        old_password: values.currentPassword,
        new_password: values.newPassword,
        confirm_password: values.confirmPassword,
      };
      const response = await post(
        getApiUrl(ENDPOINTS.USER.CHANGE_PASSWORD),
        payload
      );

      if (response.isSuccess) {
        // Clear all auth data and logout user
        logout();
        localStorage.removeItem("elite-home-auth-storage");
        sessionStorage.removeItem("elite-home-auth-storage");
        navigate("/auth/login", { replace: true });
      }
    } catch (error) {
      console.error("Error changing password", error);
    }
  };

  return (
    <div className="update-profile-w">
      <DynamicForm
        initialValues={changePasswordInitialValues}
        validationSchema={changePasswordSchema}
        onSubmit={handleSubmit}
        submitButtonLabel="Update Password"
        fields={changePasswordFields}
      />
    </div>
  );
}

export default ChangePasswordTab;

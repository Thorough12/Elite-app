import { Link, useNavigate } from "react-router-dom";
import AuthRight from "../../components/common/AuthRight";
import SEO from "../../components/common/SEO";
import DynamicForm from "../../components/common/Form/DynamicForm";
import { resetPasswordSchema } from "../../validations/auth";
import {
  resetPasswordFields,
  resetPasswordInitialValues,
} from "../../FormFields";
import {
  ResetPassword as handleResetPassword,
  ResetPasswordValues,
} from "../../services/authService";
import { useEffect, useState } from "react";
import { FormikHelpers } from "formik";
import toast from "react-hot-toast";

function ResetPassword() {
  const navigate = useNavigate();
  const [sessionId, setSessionId] = useState<string | null>(null);

  // Get session ID from sessionStorage or URL on component mount
  useEffect(() => {
    // Try to get session from storage first
    const resetSession = sessionStorage.getItem("reset-password-session");

    // If no session in storage, try to get from URL
    if (!resetSession) {
      const urlParams = new URLSearchParams(window.location.search);
      const sessionFromUrl = urlParams.get("session");

      if (sessionFromUrl) {
        // Store the session in sessionStorage for future use
        sessionStorage.setItem("reset-password-session", sessionFromUrl);
        setSessionId(sessionFromUrl);
      } else {
        toast.error(
          "No password reset session found. Please request a password reset."
        );
        navigate("/auth/forgot-password");
      }
    } else {
      setSessionId(resetSession);
    }
  }, [navigate]);

  // Custom form submission handler
  const handleFormSubmit = (
    values: { password: string; confirmPassword: string },
    formikHelpers: FormikHelpers<{ password: string; confirmPassword: string }>
  ) => {
    if (!sessionId) {
      toast.error(
        "No reset session found. Please request a password reset again."
      );
      navigate("/auth/forgot-password");
      return;
    }

    const newValues: ResetPasswordValues = {
      password: values.password,
      confirmPassword: values.confirmPassword,
      session: sessionId,
    };

    handleResetPassword(
      newValues,
      formikHelpers as FormikHelpers<ResetPasswordValues>,
      navigate
    );
  };

  return (
    <>
      <SEO
        title="Reset Password"
        description="Set a new password for your Elite Home Healthcare account."
        keywords="reset password, new password, healthcare account security, elite home healthcare"
      />
      <div className="auth-wrapper-main">
        <div className="auth-wrapper">
          <div className="row gx-0 align-items-center">
            <div className="col-lg-7 auth-form-col">
              <div className="form-wrapper">
                <h1>Reset your password</h1>
                <DynamicForm
                  initialValues={{
                    password: resetPasswordInitialValues.password,
                    confirmPassword: resetPasswordInitialValues.confirmPassword,
                  }}
                  validationSchema={resetPasswordSchema}
                  onSubmit={handleFormSubmit}
                  submitButtonLabel="Reset Password"
                  fields={resetPasswordFields}
                />
                <div className="bottom-text">
                  Remember your password?{" "}
                  <Link to="/auth/login">Back to Login</Link>
                </div>
              </div>
            </div>
            <div className="col-lg-5">
              <AuthRight />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ResetPassword;

import { Link, useNavigate } from "react-router-dom";
import AuthRight from "../../components/common/AuthRight";
import SEO from "../../components/common/SEO";
import DynamicForm from "../../components/common/Form/DynamicForm";
import { forgotPasswordSchema } from "../../validations/auth";
import {
  forgotPasswordFields,
  forgotPasswordInitialValues,
} from "../../FormFields";
import {
  ForgotPassword as handleForgotPassword,
  ForgotPasswordValues,
} from "../../services/authService";

function ForgotPassword() {
  const navigate = useNavigate();

  return (
    <>
      <SEO
        title="Forgot Password"
        description="Reset your Elite Home Healthcare account password."
        keywords="forgot password, reset password, healthcare account recovery, elite home healthcare"
      />
      <div className="auth-wrapper-main">
        <div className="auth-wrapper">
          <div className="row gx-0 align-items-center">
            <div className="col-lg-7 auth-form-col">
              <div className="form-wrapper">
                <h1>Forgot your password?</h1>
                <DynamicForm<ForgotPasswordValues>
                  initialValues={forgotPasswordInitialValues}
                  validationSchema={forgotPasswordSchema}
                  onSubmit={(values, formikHelpers) =>
                    handleForgotPassword(values, formikHelpers, navigate)
                  }
                  submitButtonLabel="Submit"
                  fields={forgotPasswordFields}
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

export default ForgotPassword;

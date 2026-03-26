/* eslint-disable @typescript-eslint/no-explicit-any */
import { Link } from "react-router-dom";
import AuthRight from "./../../components/common/AuthRight";
import { loginSchema } from "../../validations/auth";
import SEO from "../../components/common/SEO";
import DynamicForm from "../../components/common/Form/DynamicForm";
import { LoginValues } from "../../services/authService";
import LoginChildren from "../../components/auth/LoginChiled";
import { loginFields, loginInitialValues } from "../../FormFields";
import { useLogin } from "../../hooks/useLogin";

export default function Login() {
  // Use our custom login hook
  const { handleLogin } = useLogin();

  return (
    <>
      <SEO
        title="Login"
        description="Login to your Elite Home Healthcare account to access services and manage your healthcare needs."
        keywords="login, healthcare login, elite home healthcare, healthcare services"
      />
      <div className="auth-wrapper-main">
        <div className="auth-wrapper">
          <div className="row gx-0">
            <div className="col-lg-7 auth-form-col">
              <div className="form-wrapper">
                <h1>Login to Your Account</h1>
                <DynamicForm<LoginValues>
                  initialValues={loginInitialValues}
                  onSubmit={handleLogin}
                  validationSchema={loginSchema}
                  submitButtonLabel="Login"
                  fields={loginFields}
                  children={(formik) => (
                    <LoginChildren formik={formik as any} />
                  )}
                />
                <div className="bottom-text">
                  Don't have an account?{" "}
                  <Link to="/auth/registration">Sign Up</Link>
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

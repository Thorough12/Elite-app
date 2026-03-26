import { useState, useEffect } from "react";
import AuthRight from "./../../components/common/AuthRight";
import CustomButton from "../../components/common/CustomButton";
import { Modal } from "react-bootstrap";
import { ImagePath } from "../../theme/ImagePath";
import { Link, useNavigate } from "react-router-dom";
import DynamicForm from "../../components/common/Form/DynamicForm";
import { registrationSchema } from "../../validations/auth";
import { registerFields, registerInitialValues } from "../../FormFields";
import {
  RegistrationFormValues,
  RegisterUser,
} from "../../services/authService";
import SEO from "../../components/common/SEO";

export default function Registration() {
  // Auth store for login after registration
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  const handleClose = () => setShow(false);
  const handleContinue = () => {
    setShow(false);
    navigate("/auth/verify-code");
  };

  // Listen for the registration success event
  useEffect(() => {
    const handleRegistrationSuccess = () => {
      setShow(true);
    };

    window.addEventListener("registration:success", handleRegistrationSuccess);

    return () => {
      window.removeEventListener(
        "registration:success",
        handleRegistrationSuccess
      );
    };
  }, []);

  return (
    <>
      <SEO
        title="Register"
        description="Create an account with Elite Home Healthcare to access personalized healthcare services and support."
        keywords="registration, healthcare registration, elite home healthcare, healthcare services"
      />
      <div className="auth-wrapper-main">
        <div className="auth-wrapper">
          <div className="row gx-0 align-items-center">
            <div className="col-lg-7 auth-form-col">
              <div className="form-wrapper">
                <h1>Create an Account</h1>

                <DynamicForm<RegistrationFormValues>
                  initialValues={registerInitialValues}
                  validationSchema={registrationSchema}
                  onSubmit={RegisterUser}
                  submitButtonLabel="Sign Up"
                  fields={registerFields}
                />
                <div className="bottom-text">
                  Already have an account? <Link to="/auth/login">LogIn</Link>
                </div>
              </div>
            </div>
            <div className="col-lg-5">
              <AuthRight />
            </div>
          </div>
        </div>
      </div>
      <Modal show={show} onHide={handleClose} centered className="custom-modal">
        <Modal.Body>
          <div className="modal-body-w">
            <div className="modal-icon">
              <img src={ImagePath.check} alt="" />
            </div>
            <h3>Successfully Registered</h3>
            <p>Congratulations, your account has been successfully created.</p>
            <CustomButton lable="Continue" onClick={handleContinue} />
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}

/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FormikProps } from "formik";

interface LoginValues {
  email: string;
  password: string;
  rememberMe?: boolean;
}

interface LoginChildrenProps {
  formik: FormikProps<LoginValues>;
}

const LoginChildren = ({ formik }: LoginChildrenProps) => {
  const [rememberMe, setRememberMe] = useState<boolean>(false);
  const { setFieldValue } = formik;

  // Check if there's previously saved remember me preference
  useEffect(() => {
    const savedRememberMe = localStorage.getItem("elite-home-remember-me");
    if (savedRememberMe === "true") {
      setRememberMe(true);
      // Update formik state with the rememberMe value
      setFieldValue("rememberMe", true);
    }
  }, []);

  const handleRememberMeChange = () => {
    const newValue = !rememberMe;
    setRememberMe(newValue);
    // Update formik state with the new rememberMe value
    setFieldValue("rememberMe", newValue);
    // Also save preference to localStorage for next visit
    localStorage.setItem("elite-home-remember-me", String(newValue));
  };

  return (
    <>
      <div className="check-flex">
        <div className="form-check">
          <input
            className="form-check-input"
            type="checkbox"
            checked={rememberMe}
            onChange={handleRememberMeChange}
            id="flexCheckDefault"
          />
          <label className="form-check-label" htmlFor="flexCheckDefault">
            Remember Me
          </label>
        </div>
        <Link to="/auth/forgot-password">Forgot Password?</Link>
      </div>
    </>
  );
};

export default LoginChildren;

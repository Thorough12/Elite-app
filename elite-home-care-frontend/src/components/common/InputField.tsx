import React, { useState, forwardRef } from "react";
import DynamicIcon, { IconSet, IconType } from "./DynamicIcon";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
  name: string;
  id: string;
  value: string;
  type: string;
  leftIcon?: { type: IconSet, name: IconType };
  errorMsg?: string;
}
const InputField = forwardRef<HTMLInputElement, InputFieldProps>(({
  label,
  name,
  id,
  value,
  type,
  placeholder,
  leftIcon = undefined,
  errorMsg = undefined,
  onChange,
  onBlur,
  ...rest
}, ref) => {
  const [isShow, setIsShow] = useState(false);
  const resolvedType = type === "password" && isShow ? "text" : type;

  const handlePasswordToggle = () => {
    setIsShow((prev) => !prev);
  };

  return (
    <div className="input-outer-wrap">
      <div className={`form-group ${leftIcon ? 'position-relative' : ''}`}>
        {label && <label htmlFor={id}>{label}</label>}
        {leftIcon && <div className="input-icon">
          <DynamicIcon iconSet={leftIcon.type} iconName={leftIcon.name} size={20} color="#7C7C7C" />
        </div>}
        <input
          ref={ref}
          type={resolvedType}
          name={name}
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={onChange}
          onBlur={onBlur}
          className="form-control"
          {...rest}
        />

        {type === "password" && (
          <span className="password-show-hide" onClick={handlePasswordToggle} style={{ cursor: 'pointer', position: 'absolute', right: '15px', top: '65px', transform: 'translateY(-50%)' }}>
            {isShow ? <FaRegEyeSlash /> : <FaRegEye />}
          </span>
        )}
        {errorMsg && <div className="error">{errorMsg}</div>}
      </div>

    </div>
  );
});

InputField.displayName = "InputField";

export default InputField;

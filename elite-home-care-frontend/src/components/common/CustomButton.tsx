import React from "react";
import { IconType } from "react-icons";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  lable: string;
  isSubmitting?: boolean;
  type?: "submit" | "reset" | "button";
  loadingText?: string;
  Icon?: IconType; // React Icon as a prop
  IconPlacement?: "left" | "right"; // Optional prop to specify icon placement
}

const CustomButton: React.FC<ButtonProps> = ({
  isSubmitting,
  type = "submit",
  className = "",
  loadingText = "Submitting...",
  lable,
  Icon,
  IconPlacement = "right",
  ...rest
}) => {
  const baseStyles = "button";
  const mergedClassName = `${baseStyles} ${className}`.trim();
  return (
    <button
      type={type}
      disabled={isSubmitting}
      className={mergedClassName}
      {...rest}
    >
      {Icon && IconPlacement == "left" && (
        <Icon style={{ marginRight: "20px", marginLeft: 0 }} />
      )}
      {isSubmitting ? loadingText : lable}
      {Icon && IconPlacement == "right" && <Icon />}
    </button>
  );
};
export default CustomButton;

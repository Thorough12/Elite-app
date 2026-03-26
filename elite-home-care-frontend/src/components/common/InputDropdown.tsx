/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import DynamicIcon, { IconSet, IconType } from './DynamicIcon';

interface InputDropdownProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: React.ReactNode;
  options?: any[];
  defaultValue?: string;
  defaultPlaceholder?: string;
  leftIcon?: { type: IconSet; name: IconType };
  errorMsg?: string;
  name?: string;
  value?: string;
}

const InputDropdown: React.FC<InputDropdownProps> = ({
  label,
  id,
  options = [],
  defaultValue = '',
  defaultPlaceholder = 'Select Option',
  leftIcon = undefined,
  errorMsg = undefined,
  value,
  ...rest
}) => {
  return (
    <>
      <div className="form-group position-relative">
        {label && <label htmlFor={id}>{label}</label>}
        {leftIcon && (
          <div className="input-icon">
            <DynamicIcon
              iconSet={leftIcon.type}
              iconName={leftIcon.name}
              size={20}
              color="#7C7C7C"
            />
          </div>
        )}
        <select
          className="form-control"
          id={id}
          value={value || defaultValue}
          {...rest}
        >
          <option value="">{defaultPlaceholder}</option>
          {options.map(item => (
            <option value={item.id} key={item.id}>
              {item?.name ?? ''}
            </option>
          ))}
        </select>
      </div>
      {errorMsg && <div className="error">{errorMsg}</div>}
    </>
  );
};

export default InputDropdown;

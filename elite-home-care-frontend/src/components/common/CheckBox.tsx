import React from 'react';
import { Form } from 'react-bootstrap';

type CheckBoxProps = {
    title: string;
    options: string[];
    name?: string; // optional group name
    type?: 'checkbox' | 'radio'; // optional, defaults to 'checkbox'
};

const CheckBox: React.FC<CheckBoxProps> = ({
    title,
    options,
    name = 'defaultGroup',
    type = 'checkbox',
}) => {
    return (
        <div className="check_service_needed_check_wrap">
            <h4>{title}</h4>
            <Form>
                <ul>
                    {options.map((label, index) => (
                        <li key={index}>
                            <Form.Check
                                inline
                                label={label}
                                name={name}
                                type={type}
                                id={`inline-${type}-${name}-${index}`}
                            />
                        </li>
                    ))}
                </ul>
            </Form>
        </div>
    );
};

export default CheckBox;

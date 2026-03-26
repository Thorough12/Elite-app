import React from 'react';
import { Dropdown } from 'react-bootstrap';
import { BsThreeDotsVertical } from 'react-icons/bs';
import { MdOutlineModeEdit } from 'react-icons/md';
import { RiDeleteBin6Line } from 'react-icons/ri';

type ThreeDotsProps = {
    onEdit?: () => void;
    onDelete?: () => void;
};

const ThreeDots: React.FC<ThreeDotsProps> = ({ onEdit, onDelete }) => {
    return (
        <Dropdown className="ss-three-dots ss-dropdown-small">
            <Dropdown.Toggle id="dropdown-basic">
                <BsThreeDotsVertical />
            </Dropdown.Toggle>
            <Dropdown.Menu>
                {onEdit && (
                    <Dropdown.Item onClick={onEdit}>
                        <span className="ss-icon-btn">
                            <MdOutlineModeEdit />
                        </span>
                        Edit
                    </Dropdown.Item>
                )}
                {onDelete && (
                    <Dropdown.Item onClick={onDelete}>
                        <span className="ss-icon-btn btn-red">
                            <RiDeleteBin6Line />
                        </span>
                        Delete
                    </Dropdown.Item>
                )}
            </Dropdown.Menu>
        </Dropdown>
    );
};

export default ThreeDots;

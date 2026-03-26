import { FaKey } from 'react-icons/fa';
import { FiEye } from 'react-icons/fi';
import { LuPencil } from 'react-icons/lu';
import { RiDeleteBin6Line } from 'react-icons/ri';

import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { Link } from 'react-router-dom';
import { ENDPOINTS, getApiUrl } from '../../../config/api';
import { patch, post } from '../../../utils/apiUtils';
import DeleteModal from '../../DeleteModal';

/* eslint-disable @typescript-eslint/no-explicit-any */
interface RenderActionsProps {
  row: any;
  mutate?: () => void;
  onEdit?: (row: any) => void;
}

const RenderActions: React.FC<RenderActionsProps> = ({
  row,
  mutate,
  onEdit,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState('');
  const [isChanging, setIsChanging] = useState(false);
  const [changeError, setChangeError] = useState('');

  const handleDelete = async () => {
    setIsDeleting(true);
    const res = await post(
      getApiUrl(ENDPOINTS.AGENCY.REMOVE_USER) + `/${row.id}`,
      {}
    );
    setIsDeleting(false);
    setShowConfirm(false);
    if (res.isSuccess && mutate) {
      mutate();
    }
  };

  const handleChangePassword = async () => {
    setIsChanging(true);
    setChangeError('');
    try {
      // Use inbuilt getApiUrl and ENDPOINTS to build the URL
      const url = `${getApiUrl('/agency/change-password')}/${row.id}`;
      const res = await patch(url, { password });
      if (!res) {
        setChangeError((res as any)?.error || 'Failed to change password');
      } else {
        setShowPasswordModal(false);
        setPassword('');
      }
    } catch (error: any) {
      setChangeError(error.message || 'Network error');
    }
    setIsChanging(false);
  };

  return (
    <>
      <ul className="tbl-btn-wrap d-flex gap-2 list-unstyled m-0">
        <li className="pr-edit" style={{ cursor: 'pointer' }}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit && onEdit(row)}
            title="Edit"
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
            }}
          >
            <LuPencil />
          </button>
        </li>
        <li className="pr-view" style={{ cursor: 'pointer' }}>
          <Link to={`/agency/talent/member-details/${row.id}`}>
            <FiEye />
          </Link>
        </li>
        <li className="delete" style={{ cursor: 'pointer' }}>
          <RiDeleteBin6Line onClick={() => setShowConfirm(true)} />
        </li>
        <li>
          <button
            type="button"
            className="icon-btn"
            title="Change Password"
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
            }}
            onClick={() => setShowPasswordModal(true)}
          >
            <FaKey />
          </button>
        </li>
      </ul>
      <Modal
        show={showPasswordModal}
        onHide={() => {
          setShowPasswordModal(false);
          setPassword('');
          setChangeError('');
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Change Password</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter new password"
            className="form-control mb-3"
            disabled={isChanging}
          />
          {changeError && <div className="text-danger mb-2">{changeError}</div>}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="primary"
            onClick={handleChangePassword}
            disabled={isChanging || !password}
            className="btn btn-primary"
          >
            {isChanging ? 'Changing...' : 'Change'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setShowPasswordModal(false);
              setPassword('');
              setChangeError('');
            }}
            disabled={isChanging}
          >
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>
      <DeleteModal
        handleDelete={handleDelete}
        isDeleting={isDeleting}
        setShowConfirm={setShowConfirm}
        showConfirm={showConfirm}
      />
    </>
  );
};

export default RenderActions;

/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { FiEye } from 'react-icons/fi';
import { LuPencil } from 'react-icons/lu';
import { RiDeleteBin6Line } from 'react-icons/ri';
import { TiTick } from 'react-icons/ti';
import { ENDPOINTS, getApiUrl } from '../../../config/api';

import '../../../styles/ViewScheduleModal.css';
import { del, patch } from '../../../utils/apiUtils';
import DeleteModal from '../../DeleteModal';
import ViewScheduleModal from './ViewScheduleModal';

interface RenderActionsProps {
  row: any;
  mutate?: () => void;
  onEdit?: (row: any) => void;
  onDelete?: (row: any) => void;
}

const RenderActions: React.FC<RenderActionsProps> = ({
  row,
  mutate,
  onEdit,
  onDelete,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showLoader, setShowLoader] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await del(getApiUrl(`${ENDPOINTS.AGENCY.SCHEDULE.DELETE}/${row.id}`));
      if (mutate) mutate();
      // Don't call onDelete here as it would cause a duplicate API call
      // Just use it as a callback to notify the parent component
      if (onDelete) onDelete(row);
    } catch (error) {
      console.error('Error deleting schedule:', error);
    } finally {
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  const handleView = () => {
    setShowViewModal(true);
  };

  return (
    <>
      <ul className="d-flex gap-2 list-unstyled m-0">
        <li
          className="edit"
          onClick={() => onEdit && onEdit(row)}
          style={{ cursor: 'pointer' }}
        >
          <LuPencil />
        </li>
        <li className="view" onClick={handleView} style={{ cursor: 'pointer' }}>
          <FiEye />
        </li>
        <li
          className="delete"
          onClick={() => setShowConfirm(true)}
          style={{ cursor: 'pointer' }}
        >
          <RiDeleteBin6Line />
        </li>
        {row.status === 'Reschedule' ? (
          <li
            style={{ cursor: 'pointer' }}
            onClick={async () => {
              setShowLoader(true);
              try {
                const url =
                  getApiUrl('/agency/reschedule-accept') + `/${row.id}`;
                await patch(url, {});
                if (mutate) mutate();
              } catch (error) {
                console.error('Error accepting reschedule:', error);
              } finally {
                setShowLoader(false);
              }
            }}
          >
            <TiTick />
          </li>
        ) : null}
        {/* Loader Modal */}
        {showLoader && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              background: 'rgba(0,0,0,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
            }}
          >
            <div
              style={{
                background: '#fff',
                borderRadius: 24,
                minWidth: 400,
                minHeight: 120,
                boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '32px 0',
              }}
            >
              <div
                className="spinner-border text-primary mb-3"
                role="status"
                style={{ width: 48, height: 48 }}
              >
                <span className="visually-hidden">Loading...</span>
              </div>
              <div style={{ fontSize: 16, fontWeight: 500 }}>Processing...</div>
            </div>
          </div>
        )}
      </ul>

      {/* Delete Confirmation Modal */}
      <DeleteModal
        handleDelete={handleDelete}
        isDeleting={isDeleting}
        setShowConfirm={setShowConfirm}
        showConfirm={showConfirm}
      />

      {/* View Schedule Modal */}
      <ViewScheduleModal
        show={showViewModal}
        onHide={() => setShowViewModal(false)}
        schedule={row}
      />
    </>
  );
};

export default RenderActions;

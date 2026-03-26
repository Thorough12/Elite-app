/* eslint-disable @typescript-eslint/no-explicit-any */

export interface RenderActionsProps {
  row: any;
  mutate?: () => void;
}
import React, { useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { LuPencil } from 'react-icons/lu';
import { getApiUrl } from '../../../config/api';
import '../../../styles/ViewScheduleModal.css';
import { patch } from '../../../utils/apiUtils';

const RenderActions: React.FC<RenderActionsProps> = ({ row, mutate }) => {
  const [showModal, setShowModal] = useState(false);
  const [status, setStatus] = useState(row.status || '');
  const [note, setNote] = useState(row.note || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleEditClick = () => {
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const url = getApiUrl(`/agency/task-assigned/${row.id}`);
      await patch(url, { status, note });
      if (mutate) mutate();
      setShowModal(false);
    } catch {
      // Optionally show error
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <ul className="d-flex gap-2 list-unstyled m-0">
        <li
          className="edit"
          onClick={handleEditClick}
          style={{ cursor: 'pointer' }}
        >
          <LuPencil />
        </li>
      </ul>
      <Modal show={showModal} onHide={handleClose} centered>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>Edit Task</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3" controlId="formStatus">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={status}
                onChange={e => setStatus(e.target.value)}
                disabled={isSubmitting}
              >
                <option value="">Select status</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                {/* Add more statuses as needed */}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3" controlId="formNote">
              <Form.Label>Note</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={note}
                onChange={e => setNote(e.target.value)}
                disabled={isSubmitting}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default RenderActions;

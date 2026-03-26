/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useRef, useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { getApiUrl } from '../../../config/api';
import { patch } from '../../../utils/apiUtils';

interface EnhancedAddByCodeModalProps {
  showModal: boolean;
  handleClose: () => void;
  onSubmit: (code: string) => void;
}

const EnhancedAddByCodeModal: React.FC<EnhancedAddByCodeModalProps> = ({
  showModal,
  handleClose,
  onSubmit,
}) => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!code.trim()) return;
    setLoading(true);
    try {
      const url = getApiUrl('/agency/add-user-to-agency');
      await patch(url, { unique_code: code.trim() });
      onSubmit(code.trim());
      handleClose();
    } catch (err: any) {
      // Optionally show error to user
      console.log(err);
      handleClose();
    } finally {
      setLoading(false);
    }
  };

  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showModal && modalRef.current) {
      modalRef.current.focus();
    }
  }, [showModal]);

  return (
    <Modal show={showModal} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Add User By Code</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form.Group controlId="memberCode">
          <Form.Label>User Code</Form.Label>
          <Form.Control
            type="text"
            value={code}
            onChange={e => setCode(e.target.value)}
            placeholder="Enter member code"
            autoFocus
          />
        </Form.Group>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose} disabled={loading}>
          Close
        </Button>
        <Button variant="primary" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Submitting...' : 'Submit'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default EnhancedAddByCodeModal;

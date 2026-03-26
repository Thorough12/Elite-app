/* eslint-disable @typescript-eslint/no-explicit-any */
import { useFormik } from 'formik';
import { useEffect, useState } from 'react';
import { Col, Form, Modal, Row } from 'react-bootstrap';
import * as Yup from 'yup';
import { getApiUrl } from '../config/api';
import { patch } from '../utils/apiUtils';
import CustomButton from './common/CustomButton';
import './common/modal.css';

interface EligibilityFormValues {
  eligibility_status: string;
}

interface EditEligibilityModalProps {
  show: boolean;
  onHide: () => void;
  eligibilityData: any;
  onSuccess?: () => void;
}

const validationSchema = Yup.object({
  eligibility_status: Yup.string().required('Eligibility status is required'),
});

const EditEligibilityModal: React.FC<EditEligibilityModalProps> = ({
  show,
  onHide,
  eligibilityData,
  onSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formik = useFormik<EligibilityFormValues>({
    initialValues: {
      eligibility_status: '',
    },
    validationSchema,
    onSubmit: async values => {
      setIsSubmitting(true);
      try {
        const apiUrl = getApiUrl(
          `/agency/edit-eligibility/${eligibilityData.id}`
        );

        await patch(apiUrl, values);

        onHide();
        onSuccess?.();
      } catch (error: any) {
        console.error('Error updating eligibility:', error);
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  // Populate form when eligibilityData changes
  useEffect(() => {
    if (eligibilityData && show) {
      formik.setValues({
        eligibility_status: eligibilityData.eligibility_status || '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eligibilityData, show]);

  // Reset form when modal is closed
  useEffect(() => {
    if (!show) {
      formik.resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>Edit Eligibility</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form onSubmit={formik.handleSubmit}>
          <Row>
            <Col md={12}>
              <Form.Group className="mb-3">
                <Form.Label>Eligibility Status *</Form.Label>
                <Form.Select
                  name="eligibility_status"
                  value={formik.values.eligibility_status}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  isInvalid={
                    formik.touched.eligibility_status &&
                    !!formik.errors.eligibility_status
                  }
                >
                  <option value="">Select Status</option>
                  <option value="Eligible">Eligible</option>
                  <option value="Ineligible">Ineligible</option>
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {formik.errors.eligibility_status}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>
        </Form>
      </Modal.Body>

      <Modal.Footer>
        <CustomButton
          lable="Cancel"
          onClick={onHide}
          disabled={isSubmitting}
          className="btn-secondary"
        />
        <CustomButton
          type="submit"
          lable={isSubmitting ? 'Updating...' : 'Update Eligibility'}
          onClick={() => formik.handleSubmit()}
          disabled={isSubmitting}
          isSubmitting={isSubmitting}
          className="btn-primary"
        />
      </Modal.Footer>
    </Modal>
  );
};

export default EditEligibilityModal;

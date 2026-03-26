/* eslint-disable @typescript-eslint/no-explicit-any */
import { useFormik } from 'formik';
import { useEffect, useState } from 'react';
import { Col, Form, Modal, Row } from 'react-bootstrap';
import * as Yup from 'yup';
import { getApiUrl } from '../config/api';
import { post } from '../utils/apiUtils';
import CustomButton from './common/CustomButton';
import './common/modal.css';

interface EligibilityFormValues {
    date: string;
    category: string;
    eligibility_status: string;
    note: string;
}

interface EditEligibilityModalProps {
    show: boolean;
    onHide: () => void;
    onSuccess?: () => void;
    patientId: string;
}

const validationSchema = Yup.object({
    eligibility_status: Yup.string().required('Eligibility status is required'),
    date: Yup.string().required('Date is required'),
    category: Yup.string().required('Category is required'),
    note: Yup.string(),
});

const AddEligibilityModal: React.FC<EditEligibilityModalProps> = ({
    show,
    onHide,
    onSuccess,
    patientId
}) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const formik = useFormik<EligibilityFormValues>({
        initialValues: {
            date: '',
            category: '',
            eligibility_status: '',
            note: '',
        },
        validationSchema,
        onSubmit: async values => {
            setIsSubmitting(true);
            try {
                const apiUrl = getApiUrl(`/agency/add-eligibility/${patientId}`);
                await post(apiUrl, values);
                onHide();
                onSuccess?.();
            } catch (error: any) {
                console.error('Error updating eligibility:', error);
            } finally {
                setIsSubmitting(false);
            }
        },
    });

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
                <Modal.Title>Add Eligibility</Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <Form onSubmit={formik.handleSubmit}>
                    <Row>
                        {/* Date */}
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Date *</Form.Label>
                                <Form.Control
                                    type="date"
                                    name="date"
                                    value={formik.values.date}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    isInvalid={formik.touched.date && !!formik.errors.date}
                                />
                                <Form.Control.Feedback type="invalid">
                                    {formik.errors.date}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>

                        {/* Category */}
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Category *</Form.Label>
                                <Form.Select
                                    name="category"
                                    value={formik.values.category}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    isInvalid={
                                        formik.touched.category &&
                                        !!formik.errors.category
                                    }
                                >
                                    <option value="">Select Category</option>
                                    <option value="Insurance">Insurance</option>
                                    <option value="Medicaid">Medicaid</option>
                                    <option value="Medicare">Medicare</option>
                                </Form.Select>
                                <Form.Control.Feedback type="invalid">
                                    {formik.errors.category}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>

                        {/* Eligibility Status */}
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

                        {/* Note */}
                        <Col md={12}>
                            <Form.Group className="mb-3">
                                <Form.Label>Note</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={3}
                                    name="note"
                                    placeholder="Enter note"
                                    value={formik.values.note}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                />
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
                    lable={isSubmitting ? 'Adding...' : 'Add Eligibility'}
                    onClick={() => formik.handleSubmit()}
                    disabled={isSubmitting}
                    isSubmitting={isSubmitting}
                    className="btn-primary"
                />
            </Modal.Footer>
        </Modal>
    );
};

export default AddEligibilityModal;

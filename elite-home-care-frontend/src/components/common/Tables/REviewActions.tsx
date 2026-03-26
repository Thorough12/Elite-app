/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Button, Modal } from 'react-bootstrap';
import { FiEye } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { getApiUrl } from '../../../config/api';
import { fetcher } from '../../../hooks/useEmployees';
import '../../../styles/ViewScheduleModal.css';
import { post } from '../../../utils/apiUtils';

interface RenderActionsProps {
  row: any;
  mutate?: () => void;
  onEdit?: (row: any) => void;
  onDelete?: (row: any) => void;
}

const RenderActions: React.FC<RenderActionsProps> = ({ row, mutate }) => {
  const [showModal, setShowModal] = React.useState(false);
  const [fields, setFields] = React.useState<
    { characteristic_id: string | number; rating: number; name?: string }[]
  >([]);
  const [comment, setComment] = React.useState('');
  const [isAchieved, setIsAchieved] = React.useState(false);
  const [goal, setGoal] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  // Fetch characteristics from API
  const { data: characteristicsData } = useSWR(
    getApiUrl('/agency/charactaristics'),
    fetcher
  );

  React.useEffect(() => {
    if (characteristicsData?.data) {
      setFields(
        characteristicsData.data.map((item: any) => ({
          characteristic_id: item.id,
          rating: 2,
          name: item.name,
        }))
      );
    }
  }, [characteristicsData]);

  const handleFieldChange = (
    idx: number,
    key: 'characteristic_id' | 'rating',
    value: any
  ) => {
    setFields(prev =>
      prev.map((f, i) => (i === idx ? { ...f, [key]: value } : f))
    );
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await post(getApiUrl('/agency/reviews'), {
        reviewee_id: row.employee_id,
        current_review_date: new Date().toISOString().slice(0, 10),
        characteristics: fields,
        comment,
        is_achieved: isAchieved,
        goal,
      });
      setShowModal(false);
      setFields([{ characteristic_id: '', rating: 2 }]);
      setComment('');
      setIsAchieved(false);
      setGoal('');
      if (mutate) mutate();
      setShowModal(false);
    } catch (err) {
      // handle error (show toast, etc.)
      console.log(err);
    }
    setSubmitting(false);
  };

  return (
    <>
      <ul className="d-flex gap-2 list-unstyled m-0">
        <li className="view" style={{ cursor: 'pointer' }}>
          <Link to={`${row.employee_id}`}>
            <FiEye />
          </Link>
        </li>
        {!row.is_reviewed ? (
          <li
            className="edit withtext"
            style={{ cursor: 'pointer' }}
            onClick={() => setShowModal(true)}
          >
            Add
          </li>
        ) : null}
      </ul>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Review</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {(fields as any).map((field: any, idx: any) => (
            <div
              key={field.characteristic_id}
              style={{
                marginBottom: 18,
                borderBottom: '1px solid #eee',
                paddingBottom: 12,
                display: 'flex',
                alignItems: 'center',
                gap: '32px',
              }}
            >
              <div style={{ fontWeight: 500, minWidth: 180 }}>{field.name}</div>
              <div style={{ display: 'flex', gap: '24px' }}>
                {[
                  { value: 1, label: 'Dissatisfactory' },
                  { value: 2, label: 'Satisfactory' },
                  { value: 3, label: 'Good' },
                  { value: 4, label: 'Excellent' },
                ].map(opt => (
                  <label
                    key={opt.value}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontWeight: 500,
                    }}
                  >
                    <input
                      type="radio"
                      name={`rating-${field.characteristic_id}`}
                      value={opt.value}
                      checked={field.rating === opt.value}
                      onChange={() =>
                        handleFieldChange(idx, 'rating', opt.value)
                      }
                      style={{ accentColor: '#a78bfa' }}
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>
          ))}

          {/* <div style={{ marginBottom: 12 }}>
            <label style={{ fontWeight: 500, marginRight: 12 }}>
              Current Goal Achieved ?
            </label>
            <input
              type="checkbox"
              checked={isAchieved}
              onChange={e => setIsAchieved(e.target.checked)}
            />
          </div> */}
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontWeight: 500, marginRight: 12 }}>
              Current Goal Achieved?
            </label>

            <label style={{ marginRight: 12 }}>
              <input
                type="radio"
                name="goalAchieved"
                value="yes"
                checked={isAchieved === true}
                onChange={() => setIsAchieved(true)}
              />
              Yes
            </label>

            <label>
              <input
                type="radio"
                name="goalAchieved"
                value="no"
                checked={isAchieved === false}
                onChange={() => setIsAchieved(false)}
              />
              No
            </label>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ fontWeight: 500, marginBottom: 6 }}>Comment</label>
            <textarea
              className="form-control"
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={2}
              placeholder="Add a comment..."
              disabled={!isAchieved}
            />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontWeight: 500, marginBottom: 6 }}>
              Goal For Next Review
            </label>
            <input
              className="form-control"
              value={goal}
              onChange={e => setGoal(e.target.value)}
              placeholder="Enter goal for next review"
            />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            style={{
              width: '100%',
              background: '#a78bfa',
              color: '#fff',
              border: 'none',
              borderRadius: '20px',
              padding: '12px 0',
              fontSize: '18px',
              fontWeight: 500,
              cursor: 'pointer',
              marginTop: '8px',
            }}
            disabled={submitting}
            onClick={handleSubmit}
          >
            {submitting ? 'Submitting...' : 'Add'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default RenderActions;

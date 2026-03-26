/* eslint-disable @typescript-eslint/no-explicit-any */
import { format } from 'date-fns';

import { FaArrowRightLong } from 'react-icons/fa6';
import { useNavigate } from 'react-router-dom';
import CustomButton from './common/CustomButton';

interface AttendanceEntry {
  date: string;
  clockIn?: string;
  clockOut?: string;
  is_present?: boolean;
  checkin?: string;
  checkout?: string;
  caregiver_name?: string;
  member_name?: string;
  is_late?: boolean;
  late_count?: number;
  missing_count?: number;
  total_hour?: number;
}

interface WeeklyClockViewProps {
  attendance?: AttendanceEntry[];
  payroll?: boolean;
  start?: string;
  end?: string;
}

const WeeklyClockView = ({
  attendance = [],
  payroll = true,
  start,
  end,
}: WeeklyClockViewProps) => {
  // Convert attendance array to a map for fast lookup
  const timeEntries: Record<string, AttendanceEntry> = {};
  attendance.forEach(entry => {
    if (entry.date) {
      timeEntries[entry.date] = entry;
    }
  });

  // Generate days array based on start and end props
  const getDaysInRange = (): Date[] => {
    if (!start || !end) return [];
    const startDate = new Date(start);
    const endDate = new Date(end);
    const days: Date[] = [];
    for (
      let current = new Date(startDate);
      current <= endDate;
      current.setDate(current.getDate() + 1)
    ) {
      days.push(new Date(current));
    }
    return days;
  };

  const calculateHours = (inTime?: string, outTime?: string): string => {
    if (!inTime || !outTime) return '--:--';
    const [inH, inM] = inTime.split(':').map(Number);
    const [outH, outM] = outTime.split(':').map(Number);
    const totalMins = outH * 60 + outM - (inH * 60 + inM);
    const hrs = String(Math.floor(totalMins / 60)).padStart(2, '0');
    const mins = String(totalMins % 60).padStart(2, '0');
    return `${hrs}:${mins}`;
  };

  const formatTimeDisplay = (timeStr?: string) => {
    if (!timeStr) return '--:--';
    // Simply remove milliseconds part if present (e.g. 12:48:18.127 -> 12:48:18)
    if (timeStr.includes('.')) {
      return timeStr.split('.')[0];
    }
    return timeStr;
  };

  const days = getDaysInRange();

  const navigate = useNavigate();

  return (
    <div className="calender-container">
      <div className="calender-top">
        <h3>Service Hours </h3>
      </div>

      <div className="list-group">
        {days.map((day, index) => {
          const dateKey = format(day, 'yyyy-MM-dd');
          const entry = timeEntries[dateKey];
          const isOff = entry && entry.is_present === false;

          let id = null;

          if (entry) {
            id = (entry as any).id;
          }

          return (
            <div
              key={index}
              className="row mx-0 rounded"
              style={{ marginBottom: '10px' }}
            >
              <div
                className="col-1 text-end day_left"
                style={{ height: '80px', alignContent: 'center' }}
              >
                <strong>{format(day, 'EEE')}</strong>
                <br />
                <small>{format(day, 'dd MMM')}</small>
              </div>

              <div className="col-md-11 border-0 p-0">
                <div
                  className={`row align-items-center`}
                  style={{
                    height: '80px',
                    alignContent: 'center',
                  }}
                >
                  {isOff ? (
                    <div className="col-12 text-center calender-text"> scheduled</div>
                  ) : (
                    <>
                      <div className="col-md-12">
                        <div className="row">
                          <div className="col-xl-9 col-8">
                            <div className="list-group-item">
                              <div className="row">
                                <div className="col-xl-6 col-6 text-center">
                                  <div className="fw-semibold calender-text">
                                    {formatTimeDisplay(
                                      entry?.checkin || entry?.clockIn
                                    )}
                                  </div>
                                  <small>Clock In</small>
                                </div>
                                <div className="col-xl-6 col-6 text-center">
                                  <div className="fw-semibold calender-text">
                                    {formatTimeDisplay(
                                      entry?.checkout || entry?.clockOut
                                    )}
                                  </div>
                                  <small>Clock Out</small>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="col-xl-3 col-4">
                            <div className="ss-calender-right-wrap">
                              <div className="calender-right">
                                <div className="list-group-item">
                                  <div className="heding">
                                    {calculateHours(
                                      entry?.checkin || entry?.clockIn,
                                      entry?.checkout || entry?.clockOut
                                    )}
                                  </div>
                                  <small>Hrs Worked</small>
                                </div>
                              </div>
                              {!payroll &&
                              (entry?.checkin ||
                                entry?.clockIn ||
                                entry?.checkout ||
                                entry?.clockOut) ? (
                                <CustomButton
                                  lable="Track"
                                  className="btn-small track-btn"
                                  Icon={FaArrowRightLong}
                                  onClick={() => {
                                    navigate(`track/${id}`);
                                  }}
                                />
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeeklyClockView;

import { ImagePath } from '../theme/ImagePath';
import type { Notification } from './SingleNotification';

type UnreadSingleNotificationProps = {
  dayLabel: string; // "Today", "Yesterday", etc.
  notifications: Notification[];
  onNotificationClick: (id: string | number) => void | Promise<void>;
};

function UnreadSingleNotification({
  notifications,
  onNotificationClick,
}: UnreadSingleNotificationProps) {
  return (
    <div className="notification-list-single">
      {/* <div className='notificationday'>{dayLabel}</div> */}
      <ul className="notification-ul">
        {notifications.map(item => (
          <li
            key={item.id}
            onClick={() => onNotificationClick(item.id)}
            style={{ cursor: 'pointer' }}
          >
            <div className="notification-list-single-w">
              <div className="notification-icon">
                <img src={item.icon || ImagePath.clock2} alt="icon" />
              </div>
              <div className="notification-list-single-content">
                <h6>{item.title}</h6>
                <p>{item.description}</p>
              </div>
              <div className="post-time">{item.created_at}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UnreadSingleNotification;

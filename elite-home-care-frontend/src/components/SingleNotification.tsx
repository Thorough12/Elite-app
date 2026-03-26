import { ImagePath } from '../theme/ImagePath';

export type Notification = {
  id: string | number;
  title: string;
  description: string;
  created_at: string;
  icon?: string;
};

type SingleNotificationProps = {
  dayLabel: string; // "Today", "Yesterday", etc.
  notifications: Notification[];
};
function SingleNotification({ notifications }: SingleNotificationProps) {
  return (
    <div className="notification-list-single">
      {/* <div className='notificationday'>{dayLabel}</div> */}
      <ul className="notification-ul">
        {notifications.map(item => (
          <li key={item.id}>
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

export default SingleNotification;

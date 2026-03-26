/* eslint-disable react-hooks/exhaustive-deps */
import { Tab, Tabs } from 'react-bootstrap';
import Header from '../../components/layouts/Header';
import Sidebar from '../../components/layouts/Sidebar';
import SingleNotification from '../../components/SingleNotification';
import UnreadSingleNotification from '../../components/UnreadSingleNotification';
import { useNotificationContext } from '../../stores/NotificationContext';

function Notification() {
  const {
    notifications,
    filter,
    setFilter,
    markNotificationRead,
  } = useNotificationContext();

  const allNotifications = notifications;
  const unreadNotifications = notifications.filter((n: any) => !n.is_read);

  return (
    <div className="wrapper">
      <Sidebar />
      <div className="main">
        <Header />
        <main className="content">
          <div className="container-fluid">
            <div className="appointment-sec">
              <div className="dashboard-title">
                <h2>Notification</h2>
                <p>Stay updated with your latest notifications</p>
              </div>
              <div className="ss-tab-style">
                <Tabs
                  defaultActiveKey={filter === 'all' ? 'home' : 'profile'}
                  transition={false}
                  id="settings-tabs"
                  className="mb-3"
                  onSelect={k =>
                    setFilter(k === 'profile' ? 'unread' : 'all')
                  }
                >
                  <Tab eventKey="home" title="All">
                    <div className="notification-list-wrap">
                      <SingleNotification
                        dayLabel="Today"
                        notifications={allNotifications}
                      />
                    </div>
                  </Tab>

                  <Tab eventKey="profile" title="Unread">
                    <UnreadSingleNotification
                      dayLabel="Today"
                      notifications={unreadNotifications}
                      onNotificationClick={markNotificationRead}
                    />
                  </Tab>
                </Tabs>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Notification;

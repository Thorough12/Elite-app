import { useEffect, useState } from 'react';
import { BsChatDots } from 'react-icons/bs';
import { LuSearch } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import useAuthStore from '../../stores/useAuthStore';
import { useChatList } from '../../services/firebaseChatService';
import { ImagePath } from '../../theme/ImagePath';
import HeaderProfile from '../HeaderProfile';
import { useNotificationContext } from '../../stores/NotificationContext';

//import feather from "feather-icons";

const Header: React.FC = () => {
  const user = useAuthStore(state => state.user);
  const userId = user?.id || '';
  const [hasUnreadMessage, setHasUnreadMessage] = useState(false);
  const chats = useChatList(userId);
  const { unreadCount } = useNotificationContext();
  const handleSearchClick = () => {
    document.body.classList.toggle('header-search-active');
  };

  useEffect(() => {
    if (!userId) {
      setHasUnreadMessage(false);
      return;
    }

    const hasUnread = chats.some(chat => (chat.unreadCount ?? 0) > 0);
    setHasUnreadMessage(hasUnread);
  }, [chats, userId]);

  return (
    <nav className="navbar navbar-expand navbar-light navbar-bg">
      <div className="dashboar-common-top">
        <h2 className="mb-0 h2">
          Hello,{' '}
          <span>
            {user?.firstName}
            {user?.agency_name && ` (${user?.agency_name})`}
          </span>
        </h2>

        <div className="top-head-right">
          <div className="mobile-search-btn">
            <button onClick={handleSearchClick}>
              <LuSearch />
            </button>
          </div>

          {/* <div className="reports-search">
            <Form>
              <Form.Control type="email" placeholder="Search.." />
              <div className="search-icon">
                <LuSearch />
              </div>
            </Form>
          </div> */}

          <Link
            to="/officestaff/message"
            className="top-notification-icon top-message-icon"
            aria-label="Messages"
          >
            <BsChatDots />
            {hasUnreadMessage && <span className="message-dot" />}
          </Link>

          <Link
            to="/officestaff/notification"
            className={`top-notification-icon ${
              unreadCount > 0 ? 'isActive' : ''
            }`}
            aria-label="Notifications"
          >
            <img src={ImagePath.notify} alt="" />

          </Link>

          <HeaderProfile />
        </div>
      </div>
    </nav>
  );
};

export default Header;

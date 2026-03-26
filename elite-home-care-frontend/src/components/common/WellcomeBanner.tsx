import { FaArrowRight } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import useAuthStore from '../../stores/useAuthStore';

export default function WellcomeBanner() {
  const user = useAuthStore(state => state.user);
  return (
    <div className="wellcomebanner-wrap">
      <div className="wellcomebanner-top">
        <p>Welcome to Elite!</p>
        <p className="user-mail">{user?.email}</p>
      </div>
      <h2>
        {user?.firstName} {user?.lastName} <span>({user?.role})</span>
      </h2>

      <Link to="/users/profile" className="banner-arrow">
        <FaArrowRight />
      </Link>
    </div>
  );
}

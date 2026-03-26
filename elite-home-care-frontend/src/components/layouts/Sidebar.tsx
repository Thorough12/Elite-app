import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogoutUser } from '../../services/authService';
import useAuthStore from '../../stores/useAuthStore';
import { ImagePath } from '../../theme/ImagePath';

// Icons
import { AiOutlineFileProtect } from 'react-icons/ai';
import { BsCalendar2Check } from 'react-icons/bs';
import { FaAngleDown, FaAngleUp, FaTasks } from 'react-icons/fa';
import { FaHandsHoldingChild } from 'react-icons/fa6';
import { HiOutlineUserPlus } from 'react-icons/hi2';
// import { IoHelpCircleOutline } from 'react-icons/io5';
import { LuFilePlus2, LuGraduationCap } from 'react-icons/lu';
import { MdOutlineAppShortcut } from 'react-icons/md';
import { PiCreditCard } from 'react-icons/pi';
import { RiFileList2Line } from 'react-icons/ri';
import { RxDashboard } from 'react-icons/rx';
import { SlSettings } from 'react-icons/sl';
import {
  TbCalendarCheck,
  TbLogout,
  TbReport,
  TbUserStar,
} from 'react-icons/tb';
import { TiFlowMerge } from 'react-icons/ti';
import { VscChecklist } from 'react-icons/vsc';

type SubMenuItem = {
  icon: React.ReactNode;
  label: string;
  path: string;
};

type MenuItem = {
  label: string;
  icon: React.ReactNode;
  path?: string;
  action?: () => void;
  children?: SubMenuItem[];
};

const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openSubMenu, setOpenSubMenu] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Use selectors to get only what you need from the store to prevent unnecessary re-renders
  const user = useAuthStore(state => state.user);

  // Memoize the user role to prevent unnecessary re-renders
  const userRole = useMemo(() => user?.role?.toLocaleLowerCase(), [user]);

  // Handle logout action - memoize to prevent recreation on every render
  const handleLogout = useCallback(async () => {
    // Call the logout API to blacklist tokens
    await LogoutUser();
    // Navigate to login page
    navigate('/auth/login');
  }, [navigate]);

  // Dynamic menu items based on user role - memoize to prevent recreation on every render
  const menuItems = useMemo(() => {
    const baseMenuItems: MenuItem[] = [];

    // Dashboard - different paths based on role
    baseMenuItems.push({
      label: 'Dashboard',
      icon: <RxDashboard />,
      path:
        userRole === 'agency' ? '/agency/dashboard' : '/officestaff/dashboard',
    });

    // Role-specific menus
    if (userRole === 'agency') {
      // Admin menus
      baseMenuItems.push({
        label: 'Talent Management',
        icon: <RiFileList2Line />,
        children: [
          {
            label: 'Staff',  //'Members'
            path: '/agency/talent/members',
            icon: <FaHandsHoldingChild />,
          },
          {
            label: 'Job Post',
            path: '/agency/talent/job',
            icon: <LuFilePlus2 />,
          },
          {
            label: 'Work Flow',
            path: '/agency/talent/employee',
            icon: <TiFlowMerge />,
          },
          {
            label: 'Payroll',
            path: '/agency/talent/payroll',
            icon: <PiCreditCard />,
          },
          {
            label: 'Review',
            path: '/agency/talent/review',
            icon: <TbUserStar />,
          },
          {
            label: 'EVV',
            path: '/agency/talent/evv',
            icon: <MdOutlineAppShortcut />,
          },
          {
            label: 'Time & attendance',
            path: '/agency/talent/time-attendance',
            icon: <BsCalendar2Check />,
          },
          {
            label: 'Checklist',
            path: '/agency/talent/checklist',
            icon: <VscChecklist />,
          },
          {
            label: 'Scheduling',
            path: '/talent/scheduling',
            icon: <TbCalendarCheck />,
          },
        ],
      });

      baseMenuItems.push({
        label: 'Patient Management',
        icon: <HiOutlineUserPlus />,
        path: '/agency/patient/list-patient',
      });

      baseMenuItems.push({
        label: 'Compliance Management',
        icon: <AiOutlineFileProtect />,
        path: '/complaince-management',
      });

      baseMenuItems.push({
        label: 'Elite University',
        icon: <LuGraduationCap />,
        path: '/agency/elit-university',
      });

      baseMenuItems.push({
        label: 'Reports',
        icon: <TbReport />,
        path: '/agency/report',
      });

      // Settings paths based on role
      baseMenuItems.push({
        label: 'Settings',
        icon: <SlSettings />,
        path: '/agency/settings',
      });

      // Message quick access now lives in the header, so we suppress the sidebar copy to avoid duplicates.
      // baseMenuItems.push({
      //   label: 'Message',
      //   icon: <BsChatDots />,
      //   path: '/message',
      // });
    } else if (userRole === 'nurse') {
      // Staff menus

      baseMenuItems.push({
        label: 'Tasks',
        icon: <FaTasks />,
        path: '/tasks',
      });

      baseMenuItems.push({
        label: 'Compliance Management',
        icon: <AiOutlineFileProtect />,
        path: '/complaince-management',
      });

      baseMenuItems.push({
        label: 'Job List',
        icon: <LuFilePlus2 />,
        path: '/job-list',
      });

      baseMenuItems.push({
        label: 'Settings',
        icon: <SlSettings />,
        path: '/officestaff/settings',
      });

      // Message nav link removed to rely on the header icon only.
      // baseMenuItems.push({
      //   label: 'Message',
      //   icon: <BsChatDots />,
      //   path: '/message',
      // });

      // baseMenuItems.push({
      //   label: 'Help',
      //   icon: <IoHelpCircleOutline />,
      //   path: '/officestaff/help',
      // });
    } else if (userRole === 'scheduler') {
      baseMenuItems.push({
        label: 'User Management',
        icon: <RiFileList2Line />,
        children: [
          {
            label: 'Members',
            path: '/agency/talent/members',
            icon: <FaHandsHoldingChild />,
          },
          {
            label: 'Patients',
            path: '/agency/patient/list-patient',
            icon: <HiOutlineUserPlus />,
          },
        ],
      });
      baseMenuItems.push({
        label: 'Tasks',
        icon: <FaTasks />,
        path: '/tasks',
      });
      baseMenuItems.push({
        label: 'Scheduling',
        path: '/talent/scheduling',
        icon: <TbCalendarCheck />,
      });

      baseMenuItems.push({
        label: 'Settings',
        icon: <SlSettings />,
        path: '/officestaff/settings',
      });

      // Duplicate message entry removed; header icon now handles navigation.
      // baseMenuItems.push({
      //   label: 'Message',
      //   icon: <BsChatDots />,
      //   path: '/message',
      // });

      // baseMenuItems.push({
      //   label: 'Help',
      //   icon: <IoHelpCircleOutline />,
      //   path: '/officestaff/help',
      // });
    }

    // Common items for all roles
    baseMenuItems.push({
      label: 'Log Out',
      icon: <TbLogout />,
      action: handleLogout,
    });

    return baseMenuItems;
  }, [userRole, handleLogout]);

  const subMenuRef = useRef<HTMLUListElement | null>(null);

  const handleToggle = () => {
    setIsCollapsed(prev => !prev);
  };

  const toggleSubMenu = (label: string) => {
    setOpenSubMenu(prev => (prev === label ? null : label));
  };

  useEffect(() => {
    if (isCollapsed) {
      document.body.classList.add('menu-collapsed');
    } else {
      document.body.classList.remove('menu-collapsed');
    }
  }, [isCollapsed]);

  return (
    <nav id="sidebar" className="sidebar js-sidebar">
      <div className="sidebar-content js-simplebar">
        <Link className="sidebar-brand" to="#">
          <img src={ImagePath.logo} alt="Logo" />
        </Link>
        <ul className="sidebar-nav">
          {menuItems.map(item => {
            const isActive = item.path
              ? location.pathname.startsWith(item.path)
              : false;
            const isOpen = openSubMenu === item.label;
            const hasChildren = item.children && item.children.length > 0;

            return (
              <li
                key={item.label}
                className={`sidebar-item ${isActive ? 'active' : ''}`}
              >
                {hasChildren ? (
                  <div
                    className="sidebar-link"
                    onClick={() => toggleSubMenu(item.label)}
                    style={{ cursor: 'pointer' }}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    <div className="menu-arrow">
                      {isOpen ? <FaAngleUp /> : <FaAngleDown />}
                    </div>
                  </div>
                ) : item.action ? (
                  <div
                    className="sidebar-link"
                    onClick={item.action}
                    style={{ cursor: 'pointer' }}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                ) : (
                  <Link className="sidebar-link" to={item.path || '#'}>
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                )}

                {hasChildren && (
                  <ul
                    className={`subMenu ${isOpen ? 'open' : ''}`}
                    ref={subMenuRef}
                    style={{
                      maxHeight: isOpen
                        ? `${subMenuRef.current?.scrollHeight}px`
                        : '0',
                      overflow: 'hidden',
                      transition: 'max-height 0.3s ease-in-out',
                    }}
                  >
                    {item.children?.map(subItem => (
                      <li key={subItem.label} className="subMenu-link">
                        <Link
                          to={subItem.path}
                          className={
                            location.pathname === subItem.path ? 'active' : ''
                          }
                        >
                          {subItem.icon}
                          {subItem.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div
        className={`slide-btn ${isCollapsed ? 'active' : ''}`}
        onClick={handleToggle}
      >
        <img src={ImagePath.slideIcon} alt="Toggle Sidebar" />
      </div>
    </nav>
  );
};

export default Sidebar;

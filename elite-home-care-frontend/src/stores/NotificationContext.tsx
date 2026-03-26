import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from 'react';
import { getApiUrl } from '../config/api';
import { get, patch } from '../utils/apiUtils';

export type NotificationItem = {
  id: string | number;
  title: string;
  description: string;
  created_at: string;
  icon?: string;
  is_read?: boolean | number;
};

type NotificationFilter = 'all' | 'unread';

interface NotificationState {
  notifications: NotificationItem[];
  unreadCount: number;
  filter: NotificationFilter;
  isLoading: boolean;
  error: string | null;
}

type NotificationAction =
  | { type: 'SET_NOTIFICATIONS'; payload: NotificationItem[] }
  | { type: 'SET_FILTER'; payload: NotificationFilter }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  filter: 'all',
  isLoading: false,
  error: null,
};

function notificationReducer(
  state: NotificationState,
  action: NotificationAction
): NotificationState {
  switch (action.type) {
    case 'SET_NOTIFICATIONS': {
      const notifications = action.payload;
      const unreadCount = notifications.filter(n => !n.is_read).length;
      return {
        ...state,
        notifications,
        unreadCount,
        isLoading: false,
        error: null,
      };
    }
    case 'SET_FILTER':
      return { ...state, filter: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    default:
      return state;
  }
}

interface NotificationContextValue extends NotificationState {
  setFilter: (filter: NotificationFilter) => void;
  fetchNotifications: (filterOverride?: NotificationFilter) => Promise<void>;
  markNotificationRead: (id: string | number) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue | null>(
  null
);

export function NotificationProvider({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const [state, dispatch] = useReducer(notificationReducer, initialState);

  const fetchNotifications = useCallback(
    async (filterOverride?: NotificationFilter) => {
      const filter = filterOverride ?? state.filter;
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      try {
        const url = getApiUrl(
          '/core/get-notification-web' +
            (filter === 'all' ? '' : '?is_read=false')
        );
        const response = await get(url);
        const data: NotificationItem[] =
          response?.data?.data?.notifications || [];
        dispatch({ type: 'SET_NOTIFICATIONS', payload: data });
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
        dispatch({
          type: 'SET_ERROR',
          payload: 'Failed to load notifications',
        });
      }
    },
    [state.filter]
  );

  const setFilter = useCallback((filter: NotificationFilter) => {
    dispatch({ type: 'SET_FILTER', payload: filter });
  }, []);

  const markNotificationRead = useCallback(
    async (id: string | number) => {
      try {
        const url = getApiUrl('/core/notification/' + id);
        const response = await patch(url, {});
        if (response.isSuccess) {
          await fetchNotifications();
        } else {
          console.error(
            'Failed to mark notification as read:',
            response.error
          );
        }
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    },
    [fetchNotifications]
  );

  // Keep notifications in sync with the active filter
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications, state.filter]);

  const value: NotificationContextValue = {
    ...state,
    setFilter,
    fetchNotifications,
    markNotificationRead,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotificationContext(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error(
      'useNotificationContext must be used within a NotificationProvider'
    );
  }
  return ctx;
}

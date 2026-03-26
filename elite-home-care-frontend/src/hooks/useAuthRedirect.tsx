import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useAuthStore from '../stores/useAuthStore';

interface UseAuthRedirectProps {
  publicRoutes?: string[];
}

/**
 * Custom hook to handle authentication redirects based on user role
 */
export const useAuthRedirect = ({
  publicRoutes = [],
}: UseAuthRedirectProps = {}) => {
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Helper to check storage directly for user data
    const checkStorageForAuth = () => {
      // Check localStorage first for remember me data
      const localData = localStorage.getItem('elite-home-auth-storage');
      let userFromStorage = null;

      if (localData) {
        try {
          const parsedData = JSON.parse(localData);
          if (
            parsedData?.state?.rememberMe === true &&
            parsedData?.state?.user?.email
          ) {
            console.log(
              'Auth redirect using localStorage data (rememberMe enabled)'
            );
            userFromStorage = parsedData.state.user;
            return {
              isAuthFromStorage: true,
              userFromStorage: userFromStorage,
            };
          }
        } catch (e) {
          console.error('Error parsing localStorage in redirect:', e);
        }
      }

      // Then check sessionStorage if not already found in localStorage
      if (!userFromStorage) {
        const sessionData = sessionStorage.getItem('elite-home-auth-storage');
        if (sessionData) {
          try {
            const parsedData = JSON.parse(sessionData);
            if (parsedData?.state?.user?.email) {
              console.log('Auth redirect using sessionStorage data');
              userFromStorage = parsedData.state.user;
              return {
                isAuthFromStorage: true,
                userFromStorage: userFromStorage,
              };
            }
          } catch (e) {
            console.error('Error parsing sessionStorage in redirect:', e);
          }
        }
      }

      // Last resort, check localStorage again without rememberMe requirement
      if (!userFromStorage && localData) {
        try {
          const parsedData = JSON.parse(localData);
          if (parsedData?.state?.user?.email) {
            console.log('Auth redirect using localStorage data (fallback)');
            userFromStorage = parsedData.state.user;
            return {
              isAuthFromStorage: true,
              userFromStorage: userFromStorage,
            };
          }
        } catch (e) {
          console.error('Error parsing localStorage fallback in redirect:', e);
        }
      }

      return { isAuthFromStorage: false, userFromStorage: null };
    };

    // Get auth status either from Zustand state or from storage directly
    const { isAuthFromStorage, userFromStorage } = checkStorageForAuth();
    const effectiveIsAuthenticated = isAuthenticated || isAuthFromStorage;
    const effectiveUser = user || userFromStorage;

    // For public routes that aren't login/registration related
    const isPublicRoute = publicRoutes.includes(location.pathname);

    // For authenticated users
    if (effectiveIsAuthenticated && effectiveUser) {
      // Don't redirect if they're already on a suitable route
      if (location.pathname.includes('/dashboard')) {
        return;
      }

      // If on login, register, etc., redirect to appropriate dashboard
      if (!isPublicRoute || location.pathname.includes('/auth/')) {
        const role = effectiveUser.role?.toLowerCase();

        if (role === 'agency') {
          navigate('/agency/dashboard', { replace: true });
        } else if (role === 'staff' || role === '2') {
          navigate('/officestaff/dashboard', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      }
      return;
    }

    // For protected routes, redirect to login if not authenticated
    if (
      !effectiveIsAuthenticated &&
      !publicRoutes.includes(location.pathname) &&
      !location.pathname.includes('/auth/')
    ) {
      navigate('/auth/login', { replace: true });
    }
  }, [isAuthenticated, location.pathname, navigate, publicRoutes, user]);
};

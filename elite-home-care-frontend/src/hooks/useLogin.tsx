import { useNavigate } from 'react-router-dom';
import { FormikHelpers } from 'formik';
import { LoginUser, LoginValues, LogoutUser } from '../services/authService';
import useAuthStore from '../stores/useAuthStore';
import toast from 'react-hot-toast';

/**
 * Custom hook for handling login with proper navigation
 */
export const useLogin = () => {
  const navigate = useNavigate();

  const handleLogin = async (
    values: LoginValues,
    formikHelpers?: FormikHelpers<LoginValues>
  ) => {
    try {
      // Call the existing login function
      await LoginUser(values, formikHelpers);

      // Get user role from auth store to determine where to navigate
      // We have to get it after LoginUser because that's where it's set
      const { user, isAuthenticated } = useAuthStore.getState();

      if (isAuthenticated && user) {
        // Navigate based on role - without page refresh
        const role = user.role?.toLowerCase();

        // Check if user is a client and logout immediately
        if (role === 'client' || role === 'patient') {
          // Logout the user
          await LogoutUser();

          // Show toast message
          toast.error('You do not have permission to access this panel.');

          // Navigate back to login
          navigate('/auth/login', { replace: true });
          return;
        }

        if (role === 'agency') {
          navigate('/agency/dashboard', { replace: true });
        } else if (role === '2' || role === 'staff') {
          navigate('/officestaff/dashboard', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      // Error handling is already done in LoginUser
    }
  };

  return { handleLogin };
};

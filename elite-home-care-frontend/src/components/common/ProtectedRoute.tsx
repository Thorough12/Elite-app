import { ReactNode, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import useAuthStore from "../../stores/useAuthStore";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles = [],
}) => {
  // Get auth state from our store with individual selectors to prevent infinite loops
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const [redirectPath, setRedirectPath] = useState("/auth/login");

  useEffect(() => {
    // Create a flag to track whether component is mounted
    let isMounted = true;

    // Function to handle redirection logic
    const handleRedirection = () => {
      // Only update state if component is still mounted
      if (!isMounted) return;

      // Always redirect to login if not authenticated
      if (!isAuthenticated) {
        setRedirectPath("/auth/login");
        setShouldRedirect(true);
        return;
      }

      // If roles are specified and user doesn't have the required role, redirect
      if (
        allowedRoles.length > 0 &&
        user?.role &&
        !allowedRoles.includes(user.role.toLowerCase())
      ) {
        // Redirect based on user role
        if (user.role === "agency") {
          setRedirectPath("/agency/dashboard");
        } else if (user.role === "staff") {
          setRedirectPath("/officestaff/dashboard");
        } else {
          setRedirectPath("/dashboard");
        }
        setShouldRedirect(true);
        return;
      }

      // If we get here, no redirect is needed
      setShouldRedirect(false);
    };

    // Run the redirection logic
    handleRedirection();

    // Cleanup function to prevent state updates after unmount
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user, allowedRoles]);

  if (shouldRedirect) {
    return <Navigate to={redirectPath} replace />;
  }

  // If authenticated and has required role, render the children
  return <>{children}</>;
};

export default ProtectedRoute;

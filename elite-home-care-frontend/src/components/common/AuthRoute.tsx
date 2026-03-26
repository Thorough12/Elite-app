import { ReactNode, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import useAuthStore from "../../stores/useAuthStore";

interface AuthRouteProps {
  children: ReactNode;
}

/**
 * Handles redirection for authenticated users visiting public routes like login
 * If already authenticated, it redirects to the appropriate dashboard
 */
const AuthRoute: React.FC<AuthRouteProps> = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const [redirectPath, setRedirectPath] = useState("");

  // Using useEffect to avoid infinite render cycles
  useEffect(() => {
    // Create a flag to track whether component is mounted
    let isMounted = true;

    // Function to handle redirection logic
    const handleRedirection = () => {
      // Only update state if component is still mounted
      if (!isMounted) return;

      // Handle normal case when Zustand state is properly rehydrated
      if (isAuthenticated && user) {
        const role = user.role?.toLowerCase();

        console.log(role, "user role in AuthRoute");

        if (role === "agency") {
          setRedirectPath("/agency/dashboard");
        } else if (role === "scheduler" || role === "nurse") {
          setRedirectPath("/officestaff/dashboard");
        } else {
          setRedirectPath("/dashboard");
        }

        setShouldRedirect(true);
      } else {
        // Reset redirection if not authenticated
        setShouldRedirect(false);
      }
    };

    // Run the redirection logic
    handleRedirection();

    // Cleanup function to prevent state updates after unmount
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user]);

  if (shouldRedirect) {
    return <Navigate to={redirectPath} replace />;
  }

  // Not authenticated, render the children (login form, etc.)
  return <>{children}</>;
};

export default AuthRoute;

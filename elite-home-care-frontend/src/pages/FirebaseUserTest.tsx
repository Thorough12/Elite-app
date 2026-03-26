/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect } from "react";
import useAuthStore from "../stores/useAuthStore";

const FirebaseUserTest: React.FC = () => {
  const user = useAuthStore((state: any) => state.user);

  useEffect(() => {
    console.log("Current user from store:", user);
    if (user) {
      console.log("User ID:", user.id);
      console.log("User email:", user.email);
    } else {
      console.log("No user is logged in");
    }
  }, [user]);

  return (
    <div>
      <h1>Firebase User Test</h1>
      <pre>{JSON.stringify(user, null, 2)}</pre>
    </div>
  );
};

export default FirebaseUserTest;

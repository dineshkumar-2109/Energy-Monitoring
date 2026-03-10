import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { UserContext } from "../Context/UserContext";

function ProtectedRoute({ children, role }) {
  const { user } = useContext(UserContext);

  // If no user is logged in → redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If role is specified and user doesn't match → redirect to unauthorized
  if (role && user.role !== role) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Otherwise, render the protected content
  return children;
}

export default ProtectedRoute;

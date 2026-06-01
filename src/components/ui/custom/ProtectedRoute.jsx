/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";

const ProtectedRoute = ({ role, children }) => {
  const user = JSON.parse(localStorage.getItem("user"));

  const userRole = user?.role?.toLowerCase();
  const requiredRole = role?.toLowerCase();

useEffect(() => {
  if (!user) {
    if (!toast.isActive("login-required")) {
      toast.error("🔒 Please login first to access this page", {
        toastId: "login-required",
      });
    }
  } else if (requiredRole && userRole !== requiredRole) {
    if (!toast.isActive("role-required")) {
      toast.error(
        `🚫 You need a ${requiredRole} account to access this page`,
        {
          toastId: "role-required",
        }
      );
    }
  }
}, []);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
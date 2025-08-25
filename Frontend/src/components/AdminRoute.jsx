import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import {jwtDecode} from 'jwt-decode';
import { REFRESH_TOKEN, ACCESS_TOKEN } from "../constants";


const AdminRoute = ({ children }) => {
  const location = useLocation();
  const token = localStorage.getItem(ACCESS_TOKEN);

  console.log("Token retrieved:", token);

  if (!token) {
    console.log("No token found, redirecting to login");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  try {
    const decoded = jwtDecode(token);
    console.log("Decoded token:", decoded);

   if (decoded.is_superuser || decoded.is_staff) {
  return children;
} else {
  return null; 
}


  } catch (err) {
    console.log("Invalid token, redirecting to login:", err);
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
};

export default AdminRoute;

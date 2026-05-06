import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const AdminRoute = ({ children }) => {
  const { admin, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  return admin ? children : <Navigate to="/login" />;
};

export const StudentRoute = ({ children }) => {
  const { student, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  return student ? children : <Navigate to="/student/login" />;
};

export const ParentRoute = ({ children }) => {
  const { parent, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  return parent ? children : <Navigate to="/parent/login" />;
};

export const FacultyRoute = ({ children }) => {
  const { faculty, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  return faculty ? children : <Navigate to="/faculty/login" />;
};

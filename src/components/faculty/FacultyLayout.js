import React from 'react';
import { Outlet } from 'react-router-dom';
import FacultySidebar from './FacultySidebar';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/faculty/dashboard': 'Dashboard',
  '/faculty/students': 'My Students',
  '/faculty/attendance': 'Mark Attendance',
  '/faculty/courses': 'My Courses',
  '/faculty/exams': 'Exams & Grades',
  '/faculty/assignments': 'Assignments',
  '/faculty/engagement': 'Engagement Hub',
};

const FacultyLayout = () => {
  const { faculty } = useAuth();
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] || 'Faculty Portal';

  return (
    <div className="layout">
      <FacultySidebar />
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-title">{pageTitle}</span>
          </div>
          <div className="topbar-right">
            <div className="topbar-avatar" title={faculty?.name}>{faculty?.name?.[0] || 'F'}</div>
          </div>
        </header>
        <div className="page-body">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default FacultyLayout;

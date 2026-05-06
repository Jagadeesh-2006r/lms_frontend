import React from 'react';
import ParentSidebar from './ParentSidebar';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/parent/dashboard':     'Dashboard',
  '/parent/attendance':    'Attendance Record',
  '/parent/leaves':        'Leave Applications',
  '/parent/notifications': 'Notifications',
  '/parent/results':       'Academic Results',
};

const ParentLayout = ({ children }) => {
  const { parent } = useAuth();
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] || 'Parent Portal';

  return (
    <div className="layout">
      <ParentSidebar />
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-title">{pageTitle}</span>
          </div>
          <div className="topbar-right">
            <div className="topbar-avatar" title={parent?.name}>{parent?.name?.[0] || 'P'}</div>
          </div>
        </header>
        <div className="page-body">{children}</div>
      </main>
    </div>
  );
};

export default ParentLayout;

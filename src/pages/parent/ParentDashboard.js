import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

const ParentDashboard = () => {
  const { parent } = useAuth();
  const [child, setChild] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Use allSettled so one failure doesn't blank the whole dashboard
    Promise.allSettled([
      API.get('/parent/child'),
      API.get('/parent/child/attendance'),
      API.get('/parent/child/leaves'),
      API.get('/parent/notifications'),
    ]).then(([c, a, l, n]) => {
      if (c.status === 'fulfilled') setChild(c.value.data);
      if (a.status === 'fulfilled') setAttendance(a.value.data);
      if (l.status === 'fulfilled') setLeaves(l.value.data.slice(0, 3));
      if (n.status === 'fulfilled') setNotifications(n.value.data.slice(0, 3));
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  const attPct = attendance?.stats?.percentage || 0;

  return (
    <div>
      <div className="page-header">
        <h1>Welcome, {parent?.name?.split(' ')[0]}!</h1>
        <p>Monitoring: <strong>{child?.name || '—'}</strong> &nbsp;|&nbsp; {child?.program || ''} {child?.batch ? `· ${child.batch}` : ''}</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { label: 'Eco Points', value: child?.points ?? '—', icon: '⭐', color: '#ff9800' },
          { label: 'Department', value: child?.department?.name || child?.department || '—', icon: '🏛️', color: '#9c27b0' },
          { label: 'Attendance', value: `${attPct}%`, icon: '📅', color: attPct >= 75 ? '#4caf50' : '#f44336' },
          { label: 'Semester', value: child?.semester ? `Sem ${child.semester}` : '—', icon: '📚', color: '#4caf50' },
          { label: 'Leave Requests', value: leaves.length, icon: '📋', color: '#f44336' },
          { label: 'Activities Done', value: child?.completedActivities?.length ?? 0, icon: '✅', color: '#00bcd4' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-info"><h3>{s.value}</h3><p>{s.label}</p></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Attendance */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontWeight: 700 }}>Attendance Summary</h3>
            <Link to="/parent/attendance" style={{ color: '#6a1b9a', fontSize: '0.875rem', textDecoration: 'none' }}>View all →</Link>
          </div>
          {attendance ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 14 }}>
                {[['Total', attendance.stats.total, '#2196f3'], ['Present', attendance.stats.present, '#4caf50'], ['Absent', attendance.stats.absent, '#f44336']].map(([k, v, c]) => (
                  <div key={k} style={{ background: '#f7fafc', padding: 12, borderRadius: 8, textAlign: 'center' }}>
                    <p style={{ fontWeight: 700, fontSize: '1.3rem', color: c }}>{v}</p>
                    <p style={{ color: '#718096', fontSize: '0.78rem' }}>{k}</p>
                  </div>
                ))}
              </div>
              <div style={{ background: '#e2e8f0', borderRadius: 6, height: 8 }}>
                <div style={{ background: attPct >= 75 ? '#4caf50' : '#f44336', height: 8, borderRadius: 6, width: `${attPct}%`, transition: 'width 0.5s' }} />
              </div>
              <p style={{ textAlign: 'right', marginTop: 6, fontWeight: 700, fontSize: '0.875rem', color: attPct >= 75 ? '#4caf50' : '#f44336' }}>{attPct}%</p>
            </>
          ) : <p style={{ color: '#a0aec0', textAlign: 'center', padding: 20 }}>No attendance data</p>}
        </div>

        {/* Leave */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontWeight: 700 }}>Recent Leave Requests</h3>
            <Link to="/parent/leaves" style={{ color: '#6a1b9a', fontSize: '0.875rem', textDecoration: 'none' }}>View all →</Link>
          </div>
          {leaves.length === 0
            ? <p style={{ color: '#a0aec0', textAlign: 'center', padding: 20 }}>No leave applications</p>
            : leaves.map((l) => (
              <div key={l._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{l.reason}</p>
                  <p style={{ color: '#718096', fontSize: '0.75rem' }}>{l.fromDate} → {l.toDate}</p>
                </div>
                <span className={`badge badge-${l.status === 'approved' ? 'success' : l.status === 'rejected' ? 'danger' : 'warning'}`}>{l.status}</span>
              </div>
            ))}
        </div>
      </div>

      {/* Notifications */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontWeight: 700 }}>Latest Notifications</h3>
          <Link to="/parent/notifications" style={{ color: '#6a1b9a', fontSize: '0.875rem', textDecoration: 'none' }}>View all →</Link>
        </div>
        {notifications.length === 0
          ? <p style={{ color: '#a0aec0', textAlign: 'center', padding: 20 }}>No notifications</p>
          : notifications.map((n) => (
            <div key={n._id} style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
              <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{n.title}</p>
              <p style={{ color: '#718096', fontSize: '0.8rem', marginTop: 2 }}>{n.message}</p>
              <p style={{ color: '#a0aec0', fontSize: '0.75rem', marginTop: 4 }}>{new Date(n.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
      </div>
    </div>
  );
};

export default ParentDashboard;

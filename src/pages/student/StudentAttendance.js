import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const StudentAttendance = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/attendance/my')
      .then((res) => { setData(res.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load attendance'); setLoading(false); });
  }, []);

  if (loading) return <div className="loading">Loading...</div>;

  const statusColor = { present: '#4caf50', absent: '#f44336', late: '#ff9800' };
  const pct = data?.stats?.percentage || 0;

  return (
    <div>
      <div className="page-header"><h1>My Attendance</h1><p>Track your attendance records</p></div>

      {data && (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 20 }}>
            {[
              { label: 'Total Classes', value: data.stats.total, color: '#2196f3' },
              { label: 'Present', value: data.stats.present, color: '#4caf50' },
              { label: 'Absent', value: data.stats.absent, color: '#f44336' },
              { label: 'Percentage', value: `${pct}%`, color: pct >= 75 ? '#4caf50' : '#f44336' },
            ].map((s) => (
              <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
                <div className="stat-info"><h3 style={{ color: s.color }}>{s.value}</h3><p>{s.label}</p></div>
              </div>
            ))}
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 600 }}>Overall Attendance</span>
              <span style={{ fontWeight: 700, color: pct >= 75 ? '#4caf50' : '#f44336' }}>{pct}%</span>
            </div>
            <div style={{ background: '#e2e8f0', borderRadius: 8, height: 12 }}>
              <div style={{ background: pct >= 75 ? '#4caf50' : '#f44336', height: 12, borderRadius: 8, width: `${pct}%`, transition: 'width 0.5s' }} />
            </div>
            {pct < 75 && <p style={{ color: '#f44336', fontSize: '0.8rem', marginTop: 6 }}>⚠️ Attendance below 75% — risk of detention</p>}
          </div>

          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Date</th><th>Course</th><th>Faculty</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {data.records.map((r) => (
                    <tr key={r._id}>
                      <td style={{ fontWeight: 600 }}>{r.date?.split('T')[0]}</td>
                      <td>{r.course?.title || '—'}</td>
                      <td>{r.faculty?.name || '—'}</td>
                      <td>
                        <span className="badge" style={{ background: (statusColor[r.status] || '#999') + '20', color: statusColor[r.status] || '#999' }}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {data.records.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', color: '#718096', padding: 20 }}>No records found</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentAttendance;

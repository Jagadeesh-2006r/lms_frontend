import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const ParentAttendance = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/parent/child/attendance')
      .then((res) => { setData(res.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load attendance'); setLoading(false); });
  }, []);

  const statusColor = { present: '#4caf50', absent: '#f44336', late: '#ff9800' };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="page-header"><h1>Attendance Record</h1><p>Your child's attendance history</p></div>

      {data && (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 20 }}>
            {[
              { label: 'Total Days', value: data.stats.total, color: '#2196f3' },
              { label: 'Present', value: data.stats.present, color: '#4caf50' },
              { label: 'Absent', value: data.stats.absent, color: '#f44336' },
              { label: 'Percentage', value: `${data.stats.percentage}%`, color: '#9c27b0' },
            ].map((s) => (
              <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
                <div className="stat-info"><h3 style={{ color: s.color }}>{s.value}</h3><p>{s.label}</p></div>
              </div>
            ))}
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 600 }}>Overall Attendance</span>
              <span style={{ fontWeight: 700, color: data.stats.percentage >= 75 ? '#4caf50' : '#f44336' }}>{data.stats.percentage}%</span>
            </div>
            <div style={{ background: '#e2e8f0', borderRadius: 8, height: 12 }}>
              <div style={{ background: data.stats.percentage >= 75 ? '#4caf50' : '#f44336', height: 12, borderRadius: 8, width: `${data.stats.percentage}%`, transition: 'width 0.5s' }} />
            </div>
            {data.stats.percentage < 75 && <p style={{ color: '#f44336', fontSize: '0.8rem', marginTop: 6 }}>⚠️ Attendance below 75% threshold</p>}
          </div>

          <div className="card">
            <table>
              <thead><tr><th>Date</th><th>Status</th><th>Remarks</th></tr></thead>
              <tbody>
                {data.records.map((r) => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: 600 }}>{r.date}</td>
                    <td><span className="badge" style={{ background: statusColor[r.status] + '20', color: statusColor[r.status] }}>{r.status}</span></td>
                    <td style={{ color: '#718096', fontSize: '0.85rem' }}>{r.remarks || '-'}</td>
                  </tr>
                ))}
                {data.records.length === 0 && <tr><td colSpan={3} style={{ textAlign: 'center', color: '#718096', padding: 20 }}>No records found</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default ParentAttendance;

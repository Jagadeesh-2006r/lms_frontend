import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const statusColor = { paid: '#4caf50', pending: '#ff9800', overdue: '#f44336' };

const StudentFees = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/fees/my')
      .then((res) => { setData(res.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load fees'); setLoading(false); });
  }, []);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="page-header"><h1>Fee Details</h1><p>Your fee payment records</p></div>

      {data && (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
            {[
              { label: 'Total Fees', value: `₹${data.summary.total.toLocaleString()}`, color: '#2196f3' },
              { label: 'Paid', value: `₹${data.summary.paid.toLocaleString()}`, color: '#4caf50' },
              { label: 'Pending', value: `₹${data.summary.pending.toLocaleString()}`, color: '#f44336' },
            ].map((s) => (
              <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
                <div className="stat-info"><h3 style={{ color: s.color }}>{s.value}</h3><p>{s.label}</p></div>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Fee Type</th><th>Semester</th><th>Amount</th><th>Due Date</th><th>Status</th><th>Paid On</th></tr>
                </thead>
                <tbody>
                  {data.fees.map((f) => (
                    <tr key={f._id}>
                      <td style={{ fontWeight: 600, textTransform: 'capitalize' }}>{f.feeType || 'Tuition'}</td>
                      <td>{f.semester ? `Sem ${f.semester}` : '—'}</td>
                      <td style={{ fontWeight: 600 }}>₹{f.amount.toLocaleString()}</td>
                      <td>{f.dueDate?.split('T')[0]}</td>
                      <td>
                        <span className="badge" style={{ background: (statusColor[f.status] || '#999') + '20', color: statusColor[f.status] || '#999' }}>
                          {f.status}
                        </span>
                      </td>
                      <td>{f.paidDate ? f.paidDate.split('T')[0] : '—'}</td>
                    </tr>
                  ))}
                  {data.fees.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: '#718096', padding: 20 }}>No fee records</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentFees;

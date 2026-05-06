import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const StudentAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitModal, setSubmitModal] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchAssignments = async () => {
    try {
      const { data } = await API.get('/assignments');
      setAssignments(data);
    } catch { toast.error('Failed to load assignments'); }
    setLoading(false);
  };

  useEffect(() => { fetchAssignments(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post(`/assignments/${submitModal._id}/submit`, { remarks });
      toast.success('Assignment submitted!');
      setSubmitModal(null);
      setRemarks('');
      fetchAssignments();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit'); }
    setSubmitting(false);
  };

  const isOverdue = (dueDate) => new Date(dueDate) < new Date();

  if (loading) return <div className="loading">Loading...</div>;

  const pending = assignments.filter((a) => !isOverdue(a.dueDate)).length;

  return (
    <div>
      <div className="page-header"><h1>Assignments</h1><p>View and submit your assignments</p></div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 20 }}>
        {[
          { label: 'Total', value: assignments.length, color: '#2196f3' },
          { label: 'Active', value: pending, color: '#4caf50' },
          { label: 'Overdue', value: assignments.length - pending, color: '#f44336' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
            <div className="stat-info"><h3 style={{ color: s.color }}>{s.value}</h3><p>{s.label}</p></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {assignments.length === 0 && <div className="empty-state"><p>No assignments yet</p></div>}
        {assignments.map((a) => {
          const overdue = isOverdue(a.dueDate);
          return (
            <div key={a._id} className="card" style={{ borderLeft: `4px solid ${overdue ? '#f44336' : '#4caf50'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, marginBottom: 4 }}>{a.title}</p>
                  <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: 6 }}>{a.description}</p>
                  <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem', color: '#718096' }}>
                    <span>📚 {a.course?.title || '—'}</span>
                    <span>📅 Due: {a.dueDate?.split('T')[0]}</span>
                    <span>📊 Max: {a.maxMarks} marks</span>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                  <span className={`badge badge-${overdue ? 'danger' : 'success'}`}>{overdue ? 'Overdue' : 'Active'}</span>
                  {!overdue && (
                    <button
                      onClick={() => setSubmitModal(a)}
                      className="btn btn-primary btn-sm"
                      style={{ background: '#1565c0', color: 'white', fontSize: '0.8rem', padding: '6px 14px' }}
                    >Submit</button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {submitModal && (
        <div className="modal-overlay" onClick={() => setSubmitModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Submit: {submitModal.title}</h2>
              <button className="modal-close" onClick={() => setSubmitModal(null)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Remarks / Notes</label>
                <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={4} placeholder="Add any notes about your submission..." />
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setSubmitModal(null)}>Cancel</button>
                <button type="submit" className="btn" style={{ background: '#1565c0', color: 'white' }} disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentAssignments;

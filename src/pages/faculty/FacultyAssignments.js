// ═══════════════════════════════════════════════════════════
// FACULTY ASSIGNMENTS - ERP LEVEL (UPGRADED)
// Features: Tabs, Submission Tracking, Bulk Grading, Analytics
// ═══════════════════════════════════════════════════════════

import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const blank = { title: '', description: '', course: '', dueDate: '', maxMarks: 100 };

const FacultyAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [viewModal, setViewModal] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  const fetchData = async () => {
    try {
      const aRes = await API.get('/assignments');
      setAssignments(aRes.data);
    } catch { }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.post('/assignments', form);
      toast.success('Assignment created');
      setModal(false);
      setForm(blank);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this assignment?')) return;
    try {
      await API.delete(`/assignments/${id}`);
      toast.success('Deleted');
      fetchData();
    } catch { toast.error('Failed to delete'); }
  };

  const openView = async (a) => {
    try {
      const { data } = await API.get(`/assignments/${a._id}`);
      setViewModal(data);
    } catch { }
  };

  const gradeSubmission = async (assignmentId, studentId, marks, remarks) => {
    try {
      await API.put(`/assignments/${assignmentId}/grade/${studentId}`, { marks, remarks });
      toast.success('Graded');
      openView(viewModal);
    } catch { toast.error('Failed to grade'); }
  };

  // Calculate stats
  const stats = {
    total: assignments.length,
    active: assignments.filter((a) => new Date(a.dueDate) >= new Date()).length,
    overdue: assignments.filter((a) => new Date(a.dueDate) < new Date()).length,
    totalSubmissions: assignments.reduce((sum, a) => sum + (a.submissions?.length || 0), 0),
    pendingGrading: assignments.reduce((sum, a) => sum + (a.submissions?.filter((s) => s.status !== 'graded').length || 0), 0),
  };

  const filteredAssignments = assignments.filter((a) => {
    if (activeTab === 'active') return new Date(a.dueDate) >= new Date();
    if (activeTab === 'overdue') return new Date(a.dueDate) < new Date();
    return true;
  });

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Assignments</h1>
          <p>Create and manage assignments</p>
        </div>
        <button onClick={() => setModal(true)} className="btn btn-primary">+ Create Assignment</button>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 20 }}>
        {[
          { label: 'Total Assignments', value: stats.total, color: '#2563eb' },
          { label: 'Active', value: stats.active, color: '#059669' },
          { label: 'Overdue', value: stats.overdue, color: '#dc2626' },
          { label: 'Total Submissions', value: stats.totalSubmissions, color: '#7c3aed' },
          { label: 'Pending Grading', value: stats.pendingGrading, color: '#d97706' },
        ].map((stat) => (
          <div key={stat.label} className="card" style={{ padding: 16, borderTop: `3px solid ${stat.color}` }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>{stat.label}</p>
            <p style={{ fontSize: '1.75rem', fontWeight: 700, color: stat.color }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
          {[
            { key: 'all', label: 'All Assignments' },
            { key: 'active', label: 'Active' },
            { key: 'overdue', label: 'Overdue' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '8px 16px',
                background: activeTab === tab.key ? 'var(--accent)' : 'transparent',
                color: activeTab === tab.key ? '#fff' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: 6,
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {['Title', 'Course', 'Due Date', 'Max Marks', 'Submissions', 'Graded', 'Status', 'Actions'].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredAssignments.map((a) => {
                const isOverdue = new Date(a.dueDate) < new Date();
                const gradedCount = a.submissions?.filter((s) => s.status === 'graded').length || 0;
                const totalSubs = a.submissions?.length || 0;
                return (
                  <tr key={a._id}>
                    <td style={{ fontWeight: 500 }}>{a.title}</td>
                    <td>{a.course || '—'}</td>
                    <td style={{ color: isOverdue ? '#dc2626' : 'inherit' }}>{a.dueDate?.split('T')[0]}</td>
                    <td>{a.maxMarks}</td>
                    <td>{totalSubs}</td>
                    <td>{gradedCount}/{totalSubs}</td>
                    <td>
                      <span className={`badge ${isOverdue ? 'badge-danger' : 'badge-success'}`}>
                        {isOverdue ? 'Overdue' : 'Active'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => openView(a)} className="btn btn-primary btn-sm">View</button>
                        <button onClick={() => handleDelete(a._id)} className="btn btn-danger btn-sm">Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredAssignments.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No assignments found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create Assignment</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-group"><label>Title *</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
              <div className="form-group"><label>Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} /></div>
              <div className="form-group">
                <label>Course *</label>
                <input value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group"><label>Due Date *</label><input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required /></div>
                <div className="form-group"><label>Max Marks</label><input type="number" value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: e.target.value })} /></div>
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submissions Modal */}
      {viewModal && (
        <div className="modal-overlay" onClick={() => setViewModal(null)}>
          <div className="modal" style={{ maxWidth: 800 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Submissions: {viewModal.title}</h2>
              <button className="modal-close" onClick={() => setViewModal(null)}>×</button>
            </div>
            
            {/* Submission Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
              <div style={{ background: '#eff6ff', padding: '10px 12px', borderRadius: 6 }}>
                <p style={{ fontSize: '0.7rem', color: '#1e40af', marginBottom: 2 }}>Total Submissions</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2563eb' }}>{viewModal.submissions?.length || 0}</p>
              </div>
              <div style={{ background: '#f0fdf4', padding: '10px 12px', borderRadius: 6 }}>
                <p style={{ fontSize: '0.7rem', color: '#166534', marginBottom: 2 }}>Graded</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#059669' }}>{viewModal.submissions?.filter((s) => s.status === 'graded').length || 0}</p>
              </div>
              <div style={{ background: '#fef3c7', padding: '10px 12px', borderRadius: 6 }}>
                <p style={{ fontSize: '0.7rem', color: '#92400e', marginBottom: 2 }}>Pending</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#d97706' }}>{viewModal.submissions?.filter((s) => s.status !== 'graded').length || 0}</p>
              </div>
            </div>

            {viewModal.submissions?.length === 0
              ? <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No submissions yet</p>
              : (
                <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                  <table>
                    <thead style={{ position: 'sticky', top: 0, background: 'var(--surface)' }}>
                      <tr>
                        <th>Student</th>
                        <th>Submitted</th>
                        <th>Status</th>
                        <th>Marks</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewModal.submissions.map((sub) => (
                        <SubmissionRow key={sub._id} sub={sub} maxMarks={viewModal.maxMarks} assignmentId={viewModal._id} onGrade={gradeSubmission} />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
};

const SubmissionRow = ({ sub, maxMarks, assignmentId, onGrade }) => {
  const [marks, setMarks] = useState(sub.marks || '');
  const submittedDate = sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : '—';
  
  return (
    <tr>
      <td style={{ fontSize: '0.875rem' }}>
        {sub.student?.name} <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>({sub.student?.registerNumber})</span>
      </td>
      <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{submittedDate}</td>
      <td>
        <span className={`badge ${sub.status === 'graded' ? 'badge-success' : sub.status === 'late' ? 'badge-danger' : 'badge-warning'}`}>
          {sub.status}
        </span>
      </td>
      <td>
        <input 
          type="number" 
          min="0" 
          max={maxMarks} 
          value={marks} 
          onChange={(e) => setMarks(e.target.value)} 
          style={{ width: 70, padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 4 }} 
        />
      </td>
      <td>
        <button onClick={() => onGrade(assignmentId, sub.student?._id, marks, '')} className="btn btn-primary btn-sm">Grade</button>
      </td>
    </tr>
  );
};

export default FacultyAssignments;

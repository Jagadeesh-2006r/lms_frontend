import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const FacultyAttendance = () => {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [courseId, setCourseId] = useState('');

  useEffect(() => {
    Promise.all([
      API.get('/faculty/my-students'),
      API.get('/faculty-dashboard/courses'),
    ]).then(([sRes, cRes]) => {
      setStudents(sRes.data.map((s) => ({ ...s, status: 'present' })));
      setCourses(cRes.data);
      if (cRes.data.length > 0) setCourseId(cRes.data[0]._id);
    }).catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = (id, status) => {
    setStudents((prev) => prev.map((s) => s._id === id ? { ...s, status } : s));
  };

  const markAttendance = async () => {
    if (!date) { toast.error('Select a date'); return; }
    if (!courseId) { toast.error('Select a course'); return; }
    setSubmitting(true);
    try {
      await API.post('/attendance/bulk', {
        date,
        course: courseId,
        records: students.map((s) => ({ student: s._id, status: s.status })),
      });
      toast.success('Attendance marked successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark attendance');
    }
    setSubmitting(false);
  };

  if (loading) return <div className="loading">Loading...</div>;

  const presentCount = students.filter((s) => s.status === 'present').length;

  return (
    <div>
      <div className="page-header">
        <h1>Mark Attendance</h1>
        <p>{presentCount}/{students.length} present</p>
      </div>
      <div className="card">
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }} />
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
            <option value="">-- Select Course --</option>
            {courses.map((c) => <option key={c._id} value={c._id}>{c.title} ({c.code})</option>)}
          </select>
          <button
            onClick={() => setStudents((prev) => prev.map((s) => ({ ...s, status: 'present' })))}
            className="btn btn-success btn-sm"
          >Mark All Present</button>
          <button
            onClick={markAttendance}
            disabled={submitting}
            className="btn btn-primary"
            style={{ marginLeft: 'auto' }}
          >{submitting ? 'Saving...' : 'Save Attendance'}</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Reg No</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => (
                <tr key={s._id} style={{ background: s.status === 'absent' ? '#fef2f2' : undefined }}>
                  <td>{i + 1}</td>
                  <td style={{ fontWeight: 500 }}>{s.name}</td>
                  <td>{s.registerNumber}</td>
                  <td>
                    <select
                      value={s.status}
                      onChange={(e) => updateStatus(s._id, e.target.value)}
                      className={`badge ${s.status === 'present' ? 'badge-success' : 'badge-danger'}`}
                      style={{ border: 'none', padding: '4px 8px', borderRadius: 4, fontWeight: 500 }}
                    >
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                      <option value="late">Late</option>
                    </select>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No students found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FacultyAttendance;

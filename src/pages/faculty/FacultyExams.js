import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const blank = { title: '', course: '', semester: '', examDate: '', maxMarks: 100, examType: 'internal' };

const FacultyExams = () => {
  const [exams, setExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [resultsModal, setResultsModal] = useState(null);
  const [students, setStudents] = useState([]);
  const [results, setResults] = useState([]);

  const fetchExams = async () => {
    try {
      const [eRes, cRes] = await Promise.all([API.get('/exams'), API.get('/faculty-dashboard/courses')]);
      setExams(eRes.data);
      setCourses(cRes.data);
    } catch { toast.error('Failed to load exams'); }
    setLoading(false);
  };

  useEffect(() => { fetchExams(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.semester) { toast.error('Semester is required'); return; }
    setSaving(true);
    try {
      await API.post('/exams', form);
      toast.success('Exam created');
      setModal(false);
      setForm(blank);
      fetchExams();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setSaving(false);
  };

  const openResults = async (exam) => {
    try {
      const sRes = await API.get('/faculty/my-students');
      const allStudents = sRes.data;
      setStudents(allStudents);
      setResults(allStudents.map((s) => {
        const sid = s._id.toString();
        const existing = exam.results?.find((r) => {
          const rid = r.student?._id?.toString() || r.student?.toString();
          return rid === sid;
        });
        return { student: s._id, marksObtained: existing?.marksObtained ?? '', grade: existing?.grade || '' };
      }));
      setResultsModal(exam);
    } catch { toast.error('Failed to load students'); }
  };

  const saveResults = async () => {
    setSaving(true);
    try {
      await API.put(`/exams/${resultsModal._id}/results`, { results, publish: true });
      toast.success('Results saved & published');
      setResultsModal(null);
      fetchExams();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setSaving(false);
  };

  const updateResult = (idx, field, val) => {
    setResults((prev) => prev.map((r, i) => i === idx ? { ...r, [field]: val } : r));
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><h1>Exams & Grades</h1><p>Manage exams and enter student results</p></div>
        <button onClick={() => setModal(true)} className="btn btn-primary">+ Create Exam</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {['Title', 'Course', 'Type', 'Date', 'Max Marks', 'Published', 'Actions'].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {exams.map((e) => (
                <tr key={e._id}>
                  <td style={{ fontWeight: 500 }}>{e.title}</td>
                  <td>{e.course?.title || '—'}</td>
                  <td style={{ textTransform: 'capitalize' }}>{e.examType}</td>
                  <td>{e.examDate?.split('T')[0]}</td>
                  <td>{e.maxMarks}</td>
                  <td>
                    <span className={`badge ${e.isPublished ? 'badge-success' : 'badge-warning'}`}>
                      {e.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => openResults(e)} className="btn btn-primary btn-sm">Enter Results</button>
                  </td>
                </tr>
              ))}
              {exams.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No exams yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Exam Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create Exam</h2>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-group"><label>Title *</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
              <div className="form-group">
                <label>Course *</label>
                <select value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} required>
                  <option value="">Select course</option>
                  {courses.length === 0 ? (
                    <option value="" disabled>No courses available</option>
                  ) : (
                    courses.map((c) => <option key={c._id} value={c._id}>{c.title} ({c.code})</option>)
                  )}
                </select>
                {courses.length === 0 && (
                  <p style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: 4 }}>No courses assigned. Please contact admin to assign courses.</p>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group"><label>Exam Date *</label><input type="date" value={form.examDate} onChange={(e) => setForm({ ...form, examDate: e.target.value })} required /></div>
                <div className="form-group"><label>Max Marks</label><input type="number" value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: e.target.value })} /></div>
                <div className="form-group">
                  <label>Type *</label>
                  <select value={form.examType} onChange={(e) => setForm({ ...form, examType: e.target.value })}>
                    {['internal', 'midterm', 'final', 'quiz'].map((t) => <option key={t} value={t} style={{ textTransform: 'capitalize' }}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Semester *</label>
                  <select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} required>
                    <option value="">Select semester</option>
                    {['1','2','3','4','5','6','7','8'].map((s) => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving || courses.length === 0}>{saving ? 'Saving...' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Results Modal */}
      {resultsModal && (
        <div className="modal-overlay" onClick={() => setResultsModal(null)}>
          <div className="modal" style={{ maxWidth: 700 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Enter Results: {resultsModal.title}</h2>
              <button className="modal-close" onClick={() => setResultsModal(null)}>×</button>
            </div>
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              <table>
                <thead style={{ position: 'sticky', top: 0, background: 'var(--surface)' }}>
                  <tr>
                    <th>Student</th>
                    <th>Marks (/{resultsModal.maxMarks})</th>
                    <th>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr key={s._id}>
                      <td style={{ fontSize: '0.875rem' }}>{s.name} <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>({s.registerNumber})</span></td>
                      <td>
                        <input type="number" min="0" max={resultsModal.maxMarks} value={results[i]?.marksObtained || ''} onChange={(e) => updateResult(i, 'marksObtained', e.target.value)} style={{ width: 80, padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 4 }} />
                      </td>
                      <td>
                        <select value={results[i]?.grade || ''} onChange={(e) => updateResult(i, 'grade', e.target.value)} style={{ padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 4 }}>
                          <option value="">—</option>
                          {['O', 'A+', 'A', 'B+', 'B', 'C', 'F'].map((g) => <option key={g} value={g}>{g}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
              <button className="btn btn-secondary" onClick={() => setResultsModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveResults} disabled={saving}>{saving ? 'Saving...' : 'Save & Publish'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyExams;

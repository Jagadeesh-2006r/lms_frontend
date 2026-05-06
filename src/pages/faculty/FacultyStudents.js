// ═══════════════════════════════════════════════════════════
// FACULTY STUDENTS - ERP LEVEL (UPGRADED)
// Features: Individual Profiles, Performance Analytics, Export
// ═══════════════════════════════════════════════════════════

import React, { useEffect, useState, useCallback } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const FacultyStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ batch: '', academicYear: '', semester: '', search: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [profileModal, setProfileModal] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const PER_PAGE = 15;

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: PER_PAGE };
      if (filters.batch) params.batch = filters.batch;
      if (filters.academicYear) params.academicYear = filters.academicYear;
      if (filters.semester) params.semester = filters.semester;
      if (filters.search) params.search = filters.search;
      const { data } = await API.get('/faculty/my-students', { params });
      setStudents(data.students || data);
      setTotalPages(data.pages || Math.ceil((data.students || data).length / PER_PAGE));
    } catch { toast.error('Failed to load students'); }
    setLoading(false);
  }, [filters, page]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const viewProfile = async (student) => {
    setProfileModal(student);
    setProfileData(null);
    try {
      const [attRes, assignRes, examRes] = await Promise.all([
        API.get(`/faculty/student/${student._id}/attendance`),
        API.get(`/faculty/student/${student._id}/assignments`),
        API.get(`/faculty/student/${student._id}/exams`),
      ]);
      setProfileData({
        attendance: attRes.data,
        assignments: assignRes.data,
        exams: examRes.data,
      });
    } catch { toast.error('Failed to load student profile'); }
  };

  const exportCSV = () => {
    const headers = ['Name', 'Reg No', 'Program', 'Batch', 'Year', 'Semester', 'Email'];
    const rows = students.map((s) => [s.name, s.registerNumber, s.program, s.batch, s.academicYear, s.semester, s.email]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success('Exported successfully');
  };

  const paginated = students;
  
  // Reset to page 1 when filters change
  useEffect(() => { setPage(1); }, [filters]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Students</h1>
          <p>{students.length} students in your department</p>
        </div>
        <button className="btn btn-secondary" onClick={exportCSV} disabled={students.length === 0}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search name or reg no..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            style={{ flex: 1, minWidth: 200 }}
          />
          <select value={filters.academicYear} onChange={(e) => setFilters({ ...filters, academicYear: e.target.value })}>
            <option value="">All Years</option>
            {['1st Year', '2nd Year', '3rd Year', '4th Year'].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <select value={filters.semester} onChange={(e) => setFilters({ ...filters, semester: e.target.value })}>
            <option value="">All Semesters</option>
            {['1','2','3','4','5','6','7','8'].map((s) => <option key={s} value={s}>Sem {s}</option>)}
          </select>
          <input
            type="text"
            placeholder="Batch (e.g. 2023-2027)"
            value={filters.batch}
            onChange={(e) => setFilters({ ...filters, batch: e.target.value })}
            style={{ width: 180 }}
          />
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {['#', 'Name', 'Reg No', 'Program', 'Batch', 'Year', 'Semester', 'Actions'].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((s, i) => (
                    <tr key={s._id}>
                      <td>{(page - 1) * PER_PAGE + i + 1}</td>
                      <td style={{ fontWeight: 500 }}>{s.name}</td>
                      <td>{s.registerNumber}</td>
                      <td>{s.program}</td>
                      <td>{s.batch}</td>
                      <td>{s.academicYear}</td>
                      <td>Sem {s.semester}</td>
                      <td>
                        <button className="btn btn-primary btn-sm" onClick={() => viewProfile(s)}>View Profile</button>
                      </td>
                    </tr>
                  ))}
                  {paginated.length === 0 && (
                    <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No students found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="pagination">
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Page {page} of {totalPages} ({students.length} total)</span>
                <button onClick={() => setPage((p) => p - 1)} disabled={page === 1}>Prev</button>
                <button onClick={() => setPage((p) => p + 1)} disabled={page === totalPages}>Next</button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Student Profile Modal */}
      {profileModal && (
        <div className="modal-overlay" onClick={() => setProfileModal(null)}>
          <div className="modal" style={{ maxWidth: 800, maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{profileModal.name} - Profile</h2>
              <button className="modal-close" onClick={() => setProfileModal(null)}>×</button>
            </div>
            
            {/* Basic Info */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              {[
                ['Register Number', profileModal.registerNumber],
                ['Email', profileModal.email],
                ['Program', profileModal.program],
                ['Batch', profileModal.batch],
                ['Academic Year', profileModal.academicYear],
                ['Semester', `Sem ${profileModal.semester}`],
              ].map(([label, value]) => (
                <div key={label} style={{ background: 'var(--bg)', padding: '10px 12px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>{label}</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{value || '—'}</p>
                </div>
              ))}
            </div>

            {!profileData ? (
              <div className="loading">Loading profile data...</div>
            ) : (
              <>
                {/* Attendance Summary */}
                <div style={{ marginBottom: 20 }}>
                  <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: 12 }}>Attendance Summary</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                    <div style={{ background: '#f0fdf4', padding: '12px 14px', borderRadius: 6, border: '1px solid #bbf7d0' }}>
                      <p style={{ fontSize: '0.75rem', color: '#166534', marginBottom: 2 }}>Present</p>
                      <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#15803d' }}>{profileData.attendance.present || 0}</p>
                    </div>
                    <div style={{ background: '#fef2f2', padding: '12px 14px', borderRadius: 6, border: '1px solid #fecaca' }}>
                      <p style={{ fontSize: '0.75rem', color: '#991b1b', marginBottom: 2 }}>Absent</p>
                      <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#dc2626' }}>{profileData.attendance.absent || 0}</p>
                    </div>
                    <div style={{ background: '#eff6ff', padding: '12px 14px', borderRadius: 6, border: '1px solid #bfdbfe' }}>
                      <p style={{ fontSize: '0.75rem', color: '#1e40af', marginBottom: 2 }}>Percentage</p>
                      <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2563eb' }}>{profileData.attendance.percentage || 0}%</p>
                    </div>
                  </div>
                </div>

                {/* Assignments */}
                <div style={{ marginBottom: 20 }}>
                  <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: 12 }}>Assignments ({profileData.assignments.length})</h3>
                  {profileData.assignments.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>No assignments</p>
                  ) : (
                    <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                      <table>
                        <thead style={{ position: 'sticky', top: 0, background: 'var(--surface)' }}>
                          <tr><th>Title</th><th>Status</th><th>Marks</th></tr>
                        </thead>
                        <tbody>
                          {profileData.assignments.map((a) => (
                            <tr key={a._id}>
                              <td style={{ fontSize: '0.875rem' }}>{a.title}</td>
                              <td><span className={`badge ${a.status === 'graded' ? 'badge-success' : 'badge-warning'}`}>{a.status}</span></td>
                              <td>{a.marks !== null ? `${a.marks}/${a.maxMarks}` : '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Exams */}
                <div>
                  <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: 12 }}>Exam Results ({profileData.exams.length})</h3>
                  {profileData.exams.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>No exam results</p>
                  ) : (
                    <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                      <table>
                        <thead style={{ position: 'sticky', top: 0, background: 'var(--surface)' }}>
                          <tr><th>Exam</th><th>Type</th><th>Marks</th><th>Grade</th></tr>
                        </thead>
                        <tbody>
                          {profileData.exams.map((e) => (
                            <tr key={e._id}>
                              <td style={{ fontSize: '0.875rem' }}>{e.title}</td>
                              <td style={{ textTransform: 'capitalize', fontSize: '0.875rem' }}>{e.examType}</td>
                              <td>{e.marksObtained}/{e.maxMarks}</td>
                              <td><span className="badge badge-success">{e.grade || '—'}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyStudents;

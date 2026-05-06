import axios from 'axios';

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api' });

// Routes that never need a token or trigger 401 redirects
const PUBLIC_ROUTES = [
  '/auth/login', '/auth/register',
  '/student-auth/login', '/student-auth/register',
  '/parent/login', '/parent/register',
  '/faculty-auth/login', '/faculty-auth/register',
];

// Routes exclusively owned by one role
const STUDENT_ROUTES  = ['/student-auth', '/student-portal', '/leave/my', '/feedback/my', '/fees/my', '/attendance/my', '/engagement/student', '/challenges/student'];
const PARENT_ROUTES   = ['/parent'];
const FACULTY_ROUTES  = ['/faculty-auth', '/faculty-dashboard', '/faculty/my-students', '/faculty/student', '/faculty/attendance', '/faculty/me'];
// NOTE: '/faculty' (admin CRUD) is intentionally excluded — uses adminToken via fallback

API.interceptors.request.use((config) => {
  const url = config.url || '';
  const method = config.method?.toUpperCase();

  // Allow GET /departments without token (for registration dropdowns)
  if (url.startsWith('/departments') && method === 'GET') return config;

  if (PUBLIC_ROUTES.some((r) => url.startsWith(r))) return config;

  const adminToken   = localStorage.getItem('adminToken');
  const studentToken = localStorage.getItem('studentToken');
  const parentToken  = localStorage.getItem('parentToken');
  const facultyToken = localStorage.getItem('facultyToken');

  let token;

  if (STUDENT_ROUTES.some((r) => url.startsWith(r))) {
    token = studentToken;
  } else if (PARENT_ROUTES.some((r) => url.startsWith(r))) {
    token = parentToken;
  } else if (FACULTY_ROUTES.some((r) => url.startsWith(r))) {
    token = facultyToken;
  } else {
    // Shared routes: pick token based on which role is currently active
    // Priority: only one role should be logged in at a time (clearOtherSessions enforces this)
    token = studentToken || facultyToken || parentToken || adminToken;
  }

  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global response error handler
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isPublic = PUBLIC_ROUTES.some((r) => url.startsWith(r));

    if (error.response?.status === 401 && !isPublic) {
      ['adminToken', 'studentToken', 'parentToken', 'facultyToken'].forEach((k) =>
        localStorage.removeItem(k)
      );
      const path = window.location.pathname;
      const loginPaths = ['/login', '/student/login', '/faculty/login', '/parent/login'];
      if (!loginPaths.includes(path)) {
        if (path.startsWith('/student')) window.location.href = '/student/login';
        else if (path.startsWith('/faculty')) window.location.href = '/faculty/login';
        else if (path.startsWith('/parent')) window.location.href = '/parent/login';
        else window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default API;

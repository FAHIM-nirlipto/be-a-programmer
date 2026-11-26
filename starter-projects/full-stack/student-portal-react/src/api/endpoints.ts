import { request, type RequestOptions } from './http';
import type {
  Course,
  CourseInput,
  Enrollment,
  LoginRequest,
  LoginResponse,
  Page,
  RegisterResponse,
  Student,
  StudentInput,
  StudentQuery,
} from './types';

// Public endpoints: no token needed.
export const authApi = {
  login: (body: LoginRequest) =>
    request<LoginResponse>('/api/auth/login', { method: 'POST', body }),
  register: (body: LoginRequest) =>
    request<RegisterResponse>('/api/auth/register', { method: 'POST', body }),
};

/** Auth details that every protected call needs. Supplied by AuthContext. */
type Session = Pick<RequestOptions, 'token' | 'onUnauthorized'>;

/**
 * Builds the protected API functions for one session. Components call `useApi()` instead of
 * this directly, so they never have to pass the token around themselves.
 */
export function createApi(session: Session) {
  const call = <T>(path: string, options: RequestOptions = {}) =>
    request<T>(path, { ...session, ...options });

  return {
    listStudents(q: StudentQuery) {
      const params = new URLSearchParams({
        page: String(q.page),
        size: String(q.size),
        sort: q.sort,
      });
      if (q.search) params.set('search', q.search);
      return call<Page<Student>>(`/api/students?${params}`);
    },
    getStudent: (id: number) => call<Student>(`/api/students/${id}`),
    createStudent: (body: StudentInput) => call<Student>('/api/students', { method: 'POST', body }),
    updateStudent: (id: number, body: StudentInput) =>
      call<Student>(`/api/students/${id}`, { method: 'PUT', body }),
    deleteStudent: (id: number) => call<void>(`/api/students/${id}`, { method: 'DELETE' }),

    listCourses: () => call<Course[]>('/api/courses'),
    createCourse: (body: CourseInput) => call<Course>('/api/courses', { method: 'POST', body }),

    listEnrollments: (studentId: number) =>
      call<Enrollment[]>(`/api/students/${studentId}/enrollments`),
    enroll: (studentId: number, courseId: number) =>
      call<unknown>(`/api/students/${studentId}/enrollments`, {
        method: 'POST',
        body: { courseId },
      }),
  };
}

export type Api = ReturnType<typeof createApi>;

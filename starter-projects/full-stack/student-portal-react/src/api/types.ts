// TypeScript shapes for every JSON body in starter-projects/API_CONTRACT.md.
// Keeping them in one file makes the contract easy to compare with the backend code.

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number; // seconds
}

export interface RegisterResponse {
  id: number;
  username: string;
}

export interface Student {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string; // ISO date, e.g. "2010-03-14"
  grade: number;
  createdAt: string; // ISO date-time
}

/** The body for POST /api/students and PUT /api/students/{id}. */
export type StudentInput = Omit<Student, 'id' | 'createdAt'>;

export interface Course {
  id: number;
  code: string;
  title: string;
  credits: number;
}

export type CourseInput = Omit<Course, 'id'>;

export interface Enrollment {
  courseId: number;
  code: string;
  title: string;
  enrolledAt: string;
}

export interface Page<T> {
  content: T[];
  page: number; // zero-based
  size: number;
  totalElements: number;
  totalPages: number;
}

/** Every error from either backend has this shape. */
export interface ErrorBody {
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string>;
  path?: string;
}

export interface StudentQuery {
  page: number;
  size: number;
  sort: string; // "lastName,asc"
  search: string;
}

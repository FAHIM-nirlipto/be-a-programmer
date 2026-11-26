import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../api/http';
import { useAuth } from '../auth/AuthContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState, ErrorMessage, Loading } from '../components/Status';

export function StudentDetailPage() {
  const studentId = Number(useParams().id);
  const { api, canWrite, markWriteForbidden } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const student = useQuery({ queryKey: ['student', studentId], queryFn: () => api.getStudent(studentId) });

  const remove = useMutation({
    mutationFn: () => api.deleteStudent(studentId),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: ['student', studentId] });
      await queryClient.invalidateQueries({ queryKey: ['students'] });
      navigate('/students', { replace: true });
    },
    onError: (error) => {
      setConfirmDelete(false);
      if (error instanceof ApiError && error.status === 403) markWriteForbidden();
    },
  });

  if (student.isPending) return <Loading label="Loading student..." />;
  if (student.isError) return <ErrorMessage error={student.error} onRetry={() => student.refetch()} />;
  const s = student.data;

  return (
    <section>
      <p>
        <Link to="/students">&larr; All students</Link>
      </p>
      <div className="page-header">
        <h1>
          {s.firstName} {s.lastName}
        </h1>
        {canWrite && (
          <div className="actions">
            <Link to={`/students/${s.id}/edit`} className="btn">
              Edit
            </Link>
            <button type="button" className="btn btn-danger" onClick={() => setConfirmDelete(true)}>
              Delete
            </button>
          </div>
        )}
      </div>
      {remove.isError && <ErrorMessage error={remove.error} />}

      <dl className="details">
        <dt>Email</dt>
        <dd>{s.email}</dd>
        <dt>Date of birth</dt>
        <dd>{s.dateOfBirth}</dd>
        <dt>Grade</dt>
        <dd>{s.grade}</dd>
        <dt>Created</dt>
        <dd>{new Date(s.createdAt).toLocaleString()}</dd>
      </dl>

      <Enrollments studentId={s.id} />

      {confirmDelete && (
        <ConfirmDialog
          title="Delete student?"
          message={`${s.firstName} ${s.lastName} will be removed permanently. This cannot be undone.`}
          busy={remove.isPending}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => remove.mutate()}
        />
      )}
    </section>
  );
}

function Enrollments({ studentId }: { studentId: number }) {
  const { api, canWrite, markWriteForbidden } = useAuth();
  const queryClient = useQueryClient();
  const [courseId, setCourseId] = useState('');

  const enrollments = useQuery({
    queryKey: ['enrollments', studentId],
    queryFn: () => api.listEnrollments(studentId),
  });
  // The course list is only needed for the "enrol" form, so only admins load it.
  const courses = useQuery({ queryKey: ['courses'], queryFn: api.listCourses, enabled: canWrite });

  const enroll = useMutation({
    mutationFn: (id: number) => api.enroll(studentId, id),
    onSuccess: () => {
      setCourseId('');
      return queryClient.invalidateQueries({ queryKey: ['enrollments', studentId] });
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 403) markWriteForbidden();
    },
  });

  function handleEnroll(e: FormEvent) {
    e.preventDefault();
    if (courseId) enroll.mutate(Number(courseId));
  }

  const enrolledIds = new Set(enrollments.data?.map((en) => en.courseId));
  const available = courses.data?.filter((c) => !enrolledIds.has(c.id)) ?? [];

  return (
    <section className="card">
      <h2>Course enrolments</h2>
      {enrollments.isPending ? (
        <Loading label="Loading enrolments..." />
      ) : enrollments.isError ? (
        <ErrorMessage error={enrollments.error} onRetry={() => enrollments.refetch()} />
      ) : enrollments.data.length === 0 ? (
        <EmptyState>Not enrolled in any course yet.</EmptyState>
      ) : (
        <ul className="enrollments">
          {enrollments.data.map((en) => (
            <li key={en.courseId}>
              <strong>{en.code}</strong> {en.title}{' '}
              <span className="muted">since {new Date(en.enrolledAt).toLocaleDateString()}</span>
            </li>
          ))}
        </ul>
      )}

      {canWrite && (
        <form className="inline-form" onSubmit={handleEnroll}>
          <label>
            Enrol in course
            <select value={courseId} onChange={(e) => setCourseId(e.target.value)} disabled={!courses.data}>
              <option value="">{courses.isPending ? 'Loading courses...' : 'Choose a course'}</option>
              {available.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.title}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn btn-primary" disabled={!courseId || enroll.isPending}>
            {enroll.isPending ? 'Enrolling...' : 'Enrol'}
          </button>
        </form>
      )}
      {courses.isError && <ErrorMessage error={courses.error} />}
      {enroll.isError && (
        <ErrorMessage
          error={
            enroll.error instanceof ApiError && enroll.error.status === 409
              ? new Error('The student is already enrolled in that course.')
              : enroll.error
          }
        />
      )}
    </section>
  );
}

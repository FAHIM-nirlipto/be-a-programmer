import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../api/http';
import { useAuth } from '../auth/AuthContext';
import { EmptyState, ErrorMessage, Loading } from '../components/Status';

export function CoursesPage() {
  const { api, canWrite } = useAuth();
  const courses = useQuery({ queryKey: ['courses'], queryFn: api.listCourses });

  return (
    <section>
      <h1>Courses</h1>
      {courses.isPending ? (
        <Loading label="Loading courses..." />
      ) : courses.isError ? (
        <ErrorMessage error={courses.error} onRetry={() => courses.refetch()} />
      ) : courses.data.length === 0 ? (
        <EmptyState>No courses yet.</EmptyState>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Title</th>
              <th>Credits</th>
            </tr>
          </thead>
          <tbody>
            {courses.data.map((c) => (
              <tr key={c.id}>
                <td>{c.code}</td>
                <td>{c.title}</td>
                <td>{c.credits}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {canWrite && <NewCourseForm />}
    </section>
  );
}

function NewCourseForm() {
  const { api, markWriteForbidden } = useAuth();
  const queryClient = useQueryClient();
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [credits, setCredits] = useState('3');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const create = useMutation({
    mutationFn: () => api.createCourse({ code: code.trim(), title: title.trim(), credits: Number(credits) }),
    onSuccess: () => {
      setCode('');
      setTitle('');
      setErrors({});
      return queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        if (error.status === 403) markWriteForbidden();
        setErrors({ ...error.fieldErrors, form: error.status === 409 ? 'That course code already exists.' : error.message });
      }
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    // The contract does not list course rules, so we only check the obvious ones here
    // and let the server report anything else through fieldErrors.
    const found: Record<string, string> = {};
    if (!code.trim()) found.code = 'Required.';
    if (!title.trim()) found.title = 'Required.';
    if (!Number.isInteger(Number(credits)) || Number(credits) < 1) found.credits = 'Must be a positive whole number.';
    setErrors(found);
    if (Object.keys(found).length === 0) create.mutate();
  }

  return (
    <form className="card inline-form" onSubmit={handleSubmit} noValidate>
      <h2>Add course</h2>
      {errors.form && (
        <p className="alert alert-error" role="alert">
          {errors.form}
        </p>
      )}
      <label>
        Code
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="CS101" />
        {errors.code && <span className="field-error">{errors.code}</span>}
      </label>
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </label>
      <label>
        Credits
        <input type="number" min={1} value={credits} onChange={(e) => setCredits(e.target.value)} />
        {errors.credits && <span className="field-error">{errors.credits}</span>}
      </label>
      <button type="submit" className="btn btn-primary" disabled={create.isPending}>
        {create.isPending ? 'Adding...' : 'Add course'}
      </button>
    </form>
  );
}

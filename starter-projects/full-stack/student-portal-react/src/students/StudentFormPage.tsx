import { useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../api/http';
import type { Student } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { ErrorMessage, Loading } from '../components/Status';
import { toStudentInput, todayIso, validateStudent, type FieldErrors, type StudentFormValues } from './validation';

const EMPTY: StudentFormValues = { firstName: '', lastName: '', email: '', dateOfBirth: '', grade: '' };

/** One page for both "new" (/students/new) and "edit" (/students/:id/edit). */
export function StudentFormPage() {
  const { id } = useParams();
  const studentId = id ? Number(id) : null;
  const { api } = useAuth();

  // In edit mode, load the student first and only then render the form with its values.
  const existing = useQuery({
    queryKey: ['student', studentId],
    queryFn: () => api.getStudent(studentId!),
    enabled: studentId !== null,
  });

  if (studentId !== null) {
    if (existing.isPending) return <Loading label="Loading student..." />;
    if (existing.isError) return <ErrorMessage error={existing.error} onRetry={() => existing.refetch()} />;
    return <StudentForm student={existing.data} />;
  }
  return <StudentForm />;
}

function StudentForm({ student }: { student?: Student }) {
  const { api, markWriteForbidden } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [values, setValues] = useState<StudentFormValues>(
    student
      ? {
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email,
          dateOfBirth: student.dateOfBirth,
          grade: String(student.grade),
        }
      : EMPTY,
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<unknown>(null);

  const save = useMutation({
    mutationFn: () =>
      student ? api.updateStudent(student.id, toStudentInput(values)) : api.createStudent(toStudentInput(values)),
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.setQueryData(['student', saved.id], saved);
      navigate(`/students/${saved.id}`);
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        if (error.status === 400 && Object.keys(error.fieldErrors).length > 0) {
          // The server found problems our client checks did not (or the rules drifted apart).
          setErrors(error.fieldErrors as FieldErrors);
          return;
        }
        if (error.status === 409) {
          setErrors({ email: error.message || 'A student with this email already exists.' });
          return;
        }
        if (error.status === 403) markWriteForbidden();
      }
      setFormError(error);
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const found = validateStudent(values);
    setErrors(found);
    if (Object.keys(found).length === 0) save.mutate();
  }

  // A small helper keeps each input to one line: label, input, error message.
  const field = (name: keyof StudentFormValues, label: string, props: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field">
      <label htmlFor={`student-${name}`}>{label}</label>
      <input
        id={`student-${name}`}
        name={name}
        value={values[name]}
        onChange={(e) => setValues((v) => ({ ...v, [name]: e.target.value }))}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
        {...props}
      />
      {errors[name] && (
        <span id={`${name}-error`} className="field-error">
          {errors[name]}
        </span>
      )}
    </div>
  );

  return (
    <section className="form-page">
      <h1>{student ? `Edit ${student.firstName} ${student.lastName}` : 'Add student'}</h1>
      {formError !== null && <ErrorMessage error={formError} />}
      {/* noValidate: we show our own messages instead of the browser's tooltips. */}
      <form onSubmit={handleSubmit} noValidate>
        {field('firstName', 'First name', { maxLength: 50 })}
        {field('lastName', 'Last name', { maxLength: 50 })}
        {field('email', 'Email', { type: 'email' })}
        {field('dateOfBirth', 'Date of birth', { type: 'date', max: todayIso() })}
        {field('grade', 'Grade (1-12)', { type: 'number', min: 1, max: 12, step: 1 })}
        <div className="actions">
          <Link to={student ? `/students/${student.id}` : '/students'} className="btn">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={save.isPending}>
            {save.isPending ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </section>
  );
}

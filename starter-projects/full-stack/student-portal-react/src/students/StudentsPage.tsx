import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../api/http';
import type { Student, StudentQuery } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState, ErrorMessage, Loading } from '../components/Status';
import { DEFAULT_PAGE_SIZE } from '../config';

const COLUMNS: { field: keyof Student; label: string }[] = [
  { field: 'lastName', label: 'Last name' },
  { field: 'firstName', label: 'First name' },
  { field: 'email', label: 'Email' },
  { field: 'dateOfBirth', label: 'Date of birth' },
  { field: 'grade', label: 'Grade' },
];

/**
 * Paging, sorting and searching all happen on the SERVER. The browser only keeps the current
 * query in the URL (?page=1&sort=grade,desc&search=kha), which means the back button, refresh
 * and copy-pasted links all keep working.
 */
function useStudentQuery(): [StudentQuery, (changes: Partial<StudentQuery>) => void] {
  const [params, setParams] = useSearchParams();
  const query: StudentQuery = {
    page: Math.max(0, Number(params.get('page') ?? 0) || 0),
    size: Number(params.get('size')) || DEFAULT_PAGE_SIZE,
    sort: params.get('sort') ?? 'lastName,asc',
    search: params.get('search') ?? '',
  };
  const update = (changes: Partial<StudentQuery>) => {
    const next = { ...query, ...changes };
    const p = new URLSearchParams();
    if (next.page) p.set('page', String(next.page));
    if (next.size !== DEFAULT_PAGE_SIZE) p.set('size', String(next.size));
    if (next.sort !== 'lastName,asc') p.set('sort', next.sort);
    if (next.search) p.set('search', next.search);
    setParams(p, { replace: true });
  };
  return [query, update];
}

export function StudentsPage() {
  const { api, canWrite, markWriteForbidden } = useAuth();
  const queryClient = useQueryClient();
  const [query, updateQuery] = useStudentQuery();
  const [searchText, setSearchText] = useState(query.search);
  const [toDelete, setToDelete] = useState<Student | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);

  // Debounce: wait until the user stops typing for 300 ms before asking the server.
  useEffect(() => {
    const trimmed = searchText.trim();
    if (trimmed === query.search) return;
    const timer = setTimeout(() => updateQuery({ search: trimmed, page: 0 }), 300);
    return () => clearTimeout(timer);
    // Only typing should trigger this effect, so query/updateQuery are left out on purpose.
  }, [searchText]);

  const students = useQuery({
    queryKey: ['students', query],
    queryFn: () => api.listStudents(query),
    placeholderData: keepPreviousData, // keep the old page visible while the next one loads
  });

  const deleteStudent = useMutation({
    mutationFn: (id: number) => api.deleteStudent(id),
    onSuccess: () => {
      setToDelete(null);
      return queryClient.invalidateQueries({ queryKey: ['students'] });
    },
    onError: (error) => {
      setToDelete(null);
      setActionError(error);
      if (error instanceof ApiError && error.status === 403) markWriteForbidden();
    },
  });

  const [sortField, sortDir] = query.sort.split(',');
  function toggleSort(field: string) {
    const dir = sortField === field && sortDir === 'asc' ? 'desc' : 'asc';
    updateQuery({ sort: `${field},${dir}`, page: 0 });
  }

  const data = students.data;

  return (
    <section>
      <div className="page-header">
        <h1>Students</h1>
        {canWrite && (
          <Link to="/students/new" className="btn btn-primary">
            Add student
          </Link>
        )}
      </div>

      <input
        type="search"
        className="search"
        placeholder="Search by name or email"
        aria-label="Search students"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
      />

      {actionError !== null && <ErrorMessage error={actionError} />}

      {students.isPending ? (
        <Loading label="Loading students..." />
      ) : students.isError ? (
        <ErrorMessage error={students.error} onRetry={() => students.refetch()} />
      ) : data && data.content.length === 0 ? (
        <EmptyState>
          {query.search ? `No students match "${query.search}".` : 'No students yet.'}
          {query.page > 0 && (
            <>
              {' '}
              <button type="button" className="btn btn-small" onClick={() => updateQuery({ page: 0 })}>
                Back to first page
              </button>
            </>
          )}
        </EmptyState>
      ) : data ? (
        <>
          <table className={students.isFetching ? 'table fetching' : 'table'}>
            <thead>
              <tr>
                {COLUMNS.map((col) => (
                  <th
                    key={col.field}
                    aria-sort={sortField === col.field ? (sortDir === 'desc' ? 'descending' : 'ascending') : 'none'}
                  >
                    <button type="button" className="sort" onClick={() => toggleSort(col.field)}>
                      {col.label}
                      {sortField === col.field ? (sortDir === 'desc' ? ' ▼' : ' ▲') : ''}
                    </button>
                  </th>
                ))}
                <th>
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.content.map((s) => (
                <tr key={s.id}>
                  <td>
                    <Link to={`/students/${s.id}`}>{s.lastName}</Link>
                  </td>
                  <td>{s.firstName}</td>
                  <td>{s.email}</td>
                  <td>{s.dateOfBirth}</td>
                  <td>{s.grade}</td>
                  <td className="row-actions">
                    {canWrite && (
                      <>
                        <Link to={`/students/${s.id}/edit`} className="btn btn-small">
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-small btn-danger"
                          onClick={() => {
                            setActionError(null);
                            setToDelete(s);
                          }}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <nav className="pager" aria-label="Pagination">
            <button
              type="button"
              className="btn btn-small"
              disabled={data.page <= 0}
              onClick={() => updateQuery({ page: data.page - 1 })}
            >
              Previous
            </button>
            <span>
              Page {data.page + 1} of {Math.max(data.totalPages, 1)} ({data.totalElements} students)
            </span>
            <button
              type="button"
              className="btn btn-small"
              disabled={data.page + 1 >= data.totalPages}
              onClick={() => updateQuery({ page: data.page + 1 })}
            >
              Next
            </button>
          </nav>
        </>
      ) : null}

      {toDelete && (
        <ConfirmDialog
          title="Delete student?"
          message={`${toDelete.firstName} ${toDelete.lastName} will be removed permanently. This cannot be undone.`}
          busy={deleteStudent.isPending}
          onCancel={() => setToDelete(null)}
          onConfirm={() => deleteStudent.mutate(toDelete.id)}
        />
      )}
    </section>
  );
}

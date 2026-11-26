import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { Enrollment } from '../api/types';
import { ADMIN_TOKEN, USER_TOKEN, mockFetch, renderApp, student } from '../test/utils';

const COURSES = [
  { id: 1, code: 'CS101', title: 'Introduction to Programming', credits: 3 },
  { id: 2, code: 'CS201', title: 'Databases', credits: 4 },
];

describe('student details and enrolments', () => {
  it('enrols a student in a course and refreshes the list', async () => {
    const enrollments: Enrollment[] = [
      { courseId: 1, code: 'CS101', title: 'Introduction to Programming', enrolledAt: '2026-01-02T09:00:00Z' },
    ];
    const { calls } = mockFetch({
      'GET /api/students/9': { status: 200, body: student({ id: 9, firstName: 'Tania', lastName: 'Sultana' }) },
      'GET /api/students/9/enrollments': () => ({ status: 200, body: enrollments }),
      'GET /api/courses': { status: 200, body: COURSES },
      'POST /api/students/9/enrollments': ({ body }) => {
        enrollments.push({ courseId: 2, code: 'CS201', title: 'Databases', enrolledAt: '2026-02-01T09:00:00Z' });
        return { status: 201, body };
      },
    });
    const user = userEvent.setup();
    renderApp('/students/9', ADMIN_TOKEN);

    expect(await screen.findByRole('heading', { name: 'Tania Sultana' })).toBeInTheDocument();
    expect(await screen.findByText('CS101')).toBeInTheDocument();

    // Already-enrolled courses are not offered again.
    const select = screen.getByLabelText('Enrol in course');
    expect(await screen.findByRole('option', { name: 'CS201 - Databases' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /CS101/ })).not.toBeInTheDocument();

    await user.selectOptions(select, '2');
    await user.click(screen.getByRole('button', { name: 'Enrol' }));

    expect(await screen.findByText('CS201')).toBeInTheDocument();
    expect(calls.find((c) => c.method === 'POST')!.body).toEqual({ courseId: 2 });
  });

  it('shows enrolments read-only for a normal user and an empty state', async () => {
    const { calls } = mockFetch({
      'GET /api/students/4': { status: 200, body: student({ id: 4, firstName: 'Karim', lastName: 'Ahmed' }) },
      'GET /api/students/4/enrollments': { status: 200, body: [] },
    });
    renderApp('/students/4', USER_TOKEN);

    expect(await screen.findByText('Not enrolled in any course yet.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Enrol in course')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    expect(calls.some((c) => c.url.pathname === '/api/courses')).toBe(false);
  });
});

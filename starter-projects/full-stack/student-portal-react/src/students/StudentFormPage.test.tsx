import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ADMIN_TOKEN, mockFetch, renderApp, student } from '../test/utils';

async function fillForm(user: ReturnType<typeof userEvent.setup>, email = 'new@example.org') {
  await user.type(screen.getByLabelText('First name'), 'Rahim');
  await user.type(screen.getByLabelText('Last name'), 'Uddin');
  await user.type(screen.getByLabelText('Email'), email);
  // Date inputs only accept complete values, so set it in one go instead of typing.
  fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '2009-11-02' } });
  await user.type(screen.getByLabelText('Grade (1-12)'), '10');
}

describe('student form', () => {
  it('blocks submission and shows messages when client validation fails', async () => {
    const { calls } = mockFetch({});
    const user = userEvent.setup();
    renderApp('/students/new', ADMIN_TOKEN);

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getAllByText('Required.')).toHaveLength(5);
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(calls).toHaveLength(0); // nothing was sent to the server
  });

  it('creates a student and opens their page', async () => {
    const { calls } = mockFetch({
      'POST /api/students': ({ body }) => ({ status: 201, body: student({ id: 42, ...(body as object) }) }),
      'GET /api/students/42/enrollments': { status: 200, body: [] },
    });
    const user = userEvent.setup();
    renderApp('/students/new', ADMIN_TOKEN);

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('heading', { name: 'Rahim Uddin' })).toBeInTheDocument();
    expect(calls[0]!.body).toEqual({
      firstName: 'Rahim',
      lastName: 'Uddin',
      email: 'new@example.org',
      dateOfBirth: '2009-11-02',
      grade: 10,
    });
  });

  it('shows server-side fieldErrors next to the right inputs', async () => {
    mockFetch({
      'POST /api/students': {
        status: 400,
        body: {
          status: 400,
          error: 'Bad Request',
          message: 'Validation failed',
          fieldErrors: { email: 'must be a well-formed email address' },
          path: '/api/students',
        },
      },
    });
    const user = userEvent.setup();
    renderApp('/students/new', ADMIN_TOKEN);

    await fillForm(user, 'odd@example.org');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('must be a well-formed email address')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });

  it('shows a 409 duplicate email as an email field error', async () => {
    mockFetch({
      'POST /api/students': { status: 409, body: { status: 409, error: 'Conflict', message: 'Email already exists' } },
    });
    const user = userEvent.setup();
    renderApp('/students/new', ADMIN_TOKEN);

    await fillForm(user, 'taken@example.org');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Email already exists')).toBeInTheDocument();
  });

  it('loads an existing student into the form and sends a PUT', async () => {
    const existing = student({ id: 3, firstName: 'Mim', lastName: 'Akter', grade: 10 });
    const { calls } = mockFetch({
      'GET /api/students/3': { status: 200, body: existing },
      'PUT /api/students/3': ({ body }) => ({ status: 200, body: { ...existing, ...(body as object) } }),
      'GET /api/students/3/enrollments': { status: 200, body: [] },
    });
    const user = userEvent.setup();
    renderApp('/students/3/edit', ADMIN_TOKEN);

    const grade = await screen.findByLabelText('Grade (1-12)');
    expect(grade).toHaveValue(10);
    await user.clear(grade);
    await user.type(grade, '11');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('heading', { name: 'Mim Akter' })).toBeInTheDocument();
    const put = calls.find((c) => c.method === 'PUT')!;
    expect(put.body).toMatchObject({ firstName: 'Mim', grade: 11 });
  });
});

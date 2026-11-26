import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ADMIN_TOKEN, mockFetch, page, renderApp, student } from '../test/utils';

describe('authentication flow', () => {
  it('redirects anonymous visitors to the login page', async () => {
    mockFetch({});
    renderApp('/students');
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('logs in, stores the token in sessionStorage and shows the students list', async () => {
    const { calls } = mockFetch({
      'POST /api/auth/login': { status: 200, body: { accessToken: ADMIN_TOKEN, tokenType: 'Bearer', expiresIn: 3600 } },
      'GET /api/students': { status: 200, body: page([student({ lastName: 'Rahman' })]) },
    });
    const user = userEvent.setup();
    renderApp('/login');

    await user.type(screen.getByLabelText('Username'), 'admin');
    await user.type(screen.getByLabelText('Password'), 'admin12345');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('link', { name: 'Rahman' })).toBeInTheDocument();
    expect(calls[0]!.body).toEqual({ username: 'admin', password: 'admin12345' });
    expect(sessionStorage.getItem('student-portal.session')).toContain(ADMIN_TOKEN);
    // The list request carried the token we just received.
    expect(calls[1]!.headers.Authorization).toBe(`Bearer ${ADMIN_TOKEN}`);
  });

  it('shows a friendly message for wrong credentials', async () => {
    mockFetch({ 'POST /api/auth/login': { status: 401, body: { status: 401, message: 'Bad credentials' } } });
    const user = userEvent.setup();
    renderApp('/login');

    await user.type(screen.getByLabelText('Username'), 'admin');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid username or password.');
    expect(sessionStorage.getItem('student-portal.session')).toBeNull();
  });

  it('logs out and returns to the login page when the API answers 401', async () => {
    mockFetch({ 'GET /api/students': { status: 401, body: { status: 401, message: 'Token expired' } } });
    renderApp('/students', ADMIN_TOKEN);

    expect(await screen.findByText('Your session has expired. Please sign in again.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(sessionStorage.getItem('student-portal.session')).toBeNull();
  });

  it('validates the registration form before calling the server', async () => {
    const { calls } = mockFetch({});
    const user = userEvent.setup();
    renderApp('/register');

    await user.type(screen.getByLabelText('Username'), 'newbie');
    await user.type(screen.getByLabelText('Password'), 'short');
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(screen.getByText('Password must be at least 8 characters.')).toBeInTheDocument();
    expect(calls).toHaveLength(0);
  });
});

import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ADMIN_TOKEN, USER_TOKEN, makeToken, mockFetch, page, renderApp, student } from '../test/utils';

describe('students list', () => {
  it('renders a page of students and asks the server for the next page', async () => {
    const { calls } = mockFetch({
      'GET /api/students': ({ url }) =>
        url.searchParams.get('page') === '1'
          ? { status: 200, body: page([student({ lastName: 'Second' })], { page: 1, totalElements: 11, totalPages: 2 }) }
          : { status: 200, body: page([student({ lastName: 'First' })], { totalElements: 11, totalPages: 2 }) },
    });
    const user = userEvent.setup();
    renderApp('/students', ADMIN_TOKEN);

    expect(await screen.findByRole('link', { name: 'First' })).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 2 (11 students)')).toBeInTheDocument();
    expect(calls[0]!.url.search).toBe('?page=0&size=10&sort=lastName%2Casc');

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(await screen.findByRole('link', { name: 'Second' })).toBeInTheDocument();
    expect(calls.at(-1)!.url.searchParams.get('page')).toBe('1');
  });

  it('sorts on the server when a column header is clicked', async () => {
    const { calls } = mockFetch({ 'GET /api/students': { status: 200, body: page([student()]) } });
    const user = userEvent.setup();
    renderApp('/students', ADMIN_TOKEN);

    await user.click(await screen.findByRole('button', { name: 'Grade' }));
    await waitFor(() => expect(calls.at(-1)!.url.searchParams.get('sort')).toBe('grade,asc'));

    await user.click(screen.getByRole('button', { name: /Grade/ }));
    await waitFor(() => expect(calls.at(-1)!.url.searchParams.get('sort')).toBe('grade,desc'));
  });

  it('searches on the server and shows an empty state when nothing matches', async () => {
    const { calls } = mockFetch({
      'GET /api/students': ({ url }) =>
        url.searchParams.get('search') ? { status: 200, body: page([]) } : { status: 200, body: page([student()]) },
    });
    const user = userEvent.setup();
    renderApp('/students', ADMIN_TOKEN);
    await screen.findByRole('table');

    await user.type(screen.getByRole('searchbox', { name: 'Search students' }), 'zzz');

    expect(await screen.findByText('No students match "zzz".')).toBeInTheDocument();
    expect(calls.at(-1)!.url.searchParams.get('search')).toBe('zzz');
  });

  it('hides write actions from a normal user', async () => {
    mockFetch({ 'GET /api/students': { status: 200, body: page([student({ lastName: 'Visible' })]) } });
    renderApp('/students', USER_TOKEN);

    expect(await screen.findByRole('link', { name: 'Visible' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Add student' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    expect(screen.getByText('read-only')).toBeInTheDocument();
  });

  it('deletes only after the confirm dialog is accepted', async () => {
    let students = [student({ id: 1, lastName: 'Keep' }), student({ id: 2, lastName: 'Remove' })];
    const { calls } = mockFetch({
      'GET /api/students': () => ({ status: 200, body: page(students) }),
      'DELETE /api/students/2': () => {
        students = students.filter((s) => s.id !== 2);
        return { status: 204 };
      },
    });
    const user = userEvent.setup();
    renderApp('/students', ADMIN_TOKEN);

    const row = (await screen.findByRole('link', { name: 'Remove' })).closest('tr')!;
    await user.click(within(row).getByRole('button', { name: 'Delete' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(calls.some((c) => c.method === 'DELETE')).toBe(false);

    await user.click(within(row).getByRole('button', { name: 'Delete' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(screen.queryByRole('link', { name: 'Remove' })).not.toBeInTheDocument());
    expect(screen.getByRole('link', { name: 'Keep' })).toBeInTheDocument();
  });

  it('handles a 403 by explaining it and hiding write actions', async () => {
    // A token without role claims: the UI cannot know the role, so it shows the buttons...
    mockFetch({
      'GET /api/students': { status: 200, body: page([student({ id: 5, lastName: 'Locked' })]) },
      'DELETE /api/students/5': { status: 403, body: { status: 403, error: 'Forbidden', message: 'Access denied' } },
    });
    const user = userEvent.setup();
    renderApp('/students', makeToken({ sub: 'someone' }));

    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));

    // ...and the server's 403 is what teaches it otherwise.
    expect(await screen.findByRole('alert')).toHaveTextContent('You do not have permission');
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('shows an error with a retry button when loading fails', async () => {
    let up = false;
    mockFetch({
      'GET /api/students': () => (up ? { status: 200, body: page([student({ lastName: 'Back' })]) } : { status: 404 }),
    });
    const user = userEvent.setup();
    renderApp('/students', ADMIN_TOKEN);

    expect(await screen.findByRole('alert')).toHaveTextContent('Not found');
    up = true;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'Back' })).toBeInTheDocument();
  });
});

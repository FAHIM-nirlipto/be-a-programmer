import { describe, expect, it, vi } from 'vitest';
import { mockFetch } from '../test/utils';
import { ApiError, request } from './http';

describe('request()', () => {
  it('sends the bearer token and JSON body', async () => {
    const { calls } = mockFetch({ 'POST /api/students': { status: 201, body: { id: 7 } } });

    const result = await request<{ id: number }>('/api/students', { method: 'POST', body: { a: 1 }, token: 'abc' });

    expect(result).toEqual({ id: 7 });
    expect(calls[0]!.headers.Authorization).toBe('Bearer abc');
    expect(calls[0]!.body).toEqual({ a: 1 });
  });

  it('turns the contract error body into an ApiError with fieldErrors', async () => {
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

    const error = await request('/api/students', { method: 'POST', body: {} }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 400, message: 'Validation failed' });
    expect((error as ApiError).fieldErrors.email).toBe('must be a well-formed email address');
  });

  it('calls onUnauthorized only for 401s on requests that carried a token', async () => {
    mockFetch({ 'GET /api/students': { status: 401, body: { status: 401, message: 'Unauthorized' } } });
    const onUnauthorized = vi.fn();

    await request('/api/students', { onUnauthorized }).catch(() => {});
    expect(onUnauthorized).not.toHaveBeenCalled();

    await request('/api/students', { token: 'expired', onUnauthorized }).catch(() => {});
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('reports a network failure as status 0', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(request('/api/courses')).rejects.toMatchObject({ status: 0 });
  });
});

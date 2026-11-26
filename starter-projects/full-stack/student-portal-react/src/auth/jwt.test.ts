import { describe, expect, it } from 'vitest';
import { makeToken } from '../test/utils';
import { readTokenInfo } from './jwt';

describe('readTokenInfo', () => {
  it.each([
    [{ sub: 'admin', roles: ['ROLE_ADMIN'] }, 'ADMIN'], // Spring style
    [{ sub: 'admin', authorities: [{ authority: 'ROLE_ADMIN' }] }, 'ADMIN'],
    [{ username: 'admin', role: 'ADMIN' }, 'ADMIN'], // Django / custom claim
    [{ sub: 'admin', scope: 'read write ADMIN' }, 'ADMIN'],
    [{ username: 'admin', is_staff: true }, 'ADMIN'],
    [{ sub: 'student', roles: ['ROLE_USER'] }, 'USER'],
    [{ sub: 'student' }, 'UNKNOWN'], // no role claim at all
  ])('reads %j as %s', (claims, expected) => {
    expect(readTokenInfo(makeToken(claims)).role).toBe(expected);
  });

  it('handles opaque (non-JWT) tokens without crashing', () => {
    expect(readTokenInfo('just-a-random-token')).toEqual({ username: null, role: 'UNKNOWN' });
  });
});

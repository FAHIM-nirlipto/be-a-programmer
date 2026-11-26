import { describe, expect, it } from 'vitest';
import { toStudentInput, validateStudent, type StudentFormValues } from './validation';

const NOW = new Date(2026, 10, 19); // 19 Nov 2026 (months are zero-based in JS)
const valid: StudentFormValues = {
  firstName: 'Ayesha',
  lastName: 'Khan',
  email: 'ayesha@example.org',
  dateOfBirth: '2010-03-14',
  grade: '9',
};

describe('validateStudent (mirrors the server rules)', () => {
  it('accepts a valid student', () => {
    expect(validateStudent(valid, NOW)).toEqual({});
  });

  it('reports every broken rule at once', () => {
    const errors = validateStudent(
      { firstName: '  ', lastName: 'x'.repeat(51), email: 'not-an-email', dateOfBirth: '2026-11-19', grade: '13' },
      NOW,
    );
    expect(errors).toEqual({
      firstName: 'Required.',
      lastName: 'Must be at most 50 characters.',
      email: 'Enter a valid email address.',
      dateOfBirth: 'Must be in the past.', // today is not "in the past"
      grade: 'Must be a whole number from 1 to 12.',
    });
  });

  it('rejects fractional and empty grades', () => {
    expect(validateStudent({ ...valid, grade: '9.5' }, NOW).grade).toBeDefined();
    expect(validateStudent({ ...valid, grade: '' }, NOW).grade).toBe('Required.');
  });

  it('trims text and converts grade to a number for the API', () => {
    expect(toStudentInput({ ...valid, firstName: ' Ayesha ', grade: '12' })).toMatchObject({
      firstName: 'Ayesha',
      grade: 12,
    });
  });
});

import type { StudentInput } from '../api/types';

/**
 * Client-side validation that mirrors the server rules in API_CONTRACT.md:
 *   firstName, lastName: required, 1-50 chars
 *   email: required, valid (uniqueness can only be checked by the server -> 409)
 *   dateOfBirth: in the past
 *   grade: 1..12
 *
 * Client validation is for *speed and friendliness*; the server validation is for *safety*.
 * Never rely on the browser alone - anyone can call the API with curl.
 */

/** What the form holds: strings, exactly as typed into the inputs. */
export interface StudentFormValues {
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  grade: string;
}

export type FieldErrors = Partial<Record<keyof StudentFormValues, string>>;

// Deliberately simple: something@something.something with no spaces.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Today's date as YYYY-MM-DD in the user's local time zone. */
export function todayIso(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function validateStudent(values: StudentFormValues, now = new Date()): FieldErrors {
  const errors: FieldErrors = {};

  for (const field of ['firstName', 'lastName'] as const) {
    const value = values[field].trim();
    if (!value) errors[field] = 'Required.';
    else if (value.length > 50) errors[field] = 'Must be at most 50 characters.';
  }

  const email = values.email.trim();
  if (!email) errors.email = 'Required.';
  else if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';

  if (!values.dateOfBirth) errors.dateOfBirth = 'Required.';
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.dateOfBirth)) errors.dateOfBirth = 'Use the format YYYY-MM-DD.';
  // ISO dates compare correctly as strings: "2010-03-14" < "2026-11-19".
  else if (values.dateOfBirth >= todayIso(now)) errors.dateOfBirth = 'Must be in the past.';

  const grade = Number(values.grade);
  if (values.grade.trim() === '') errors.grade = 'Required.';
  else if (!Number.isInteger(grade) || grade < 1 || grade > 12) errors.grade = 'Must be a whole number from 1 to 12.';

  return errors;
}

export function toStudentInput(values: StudentFormValues): StudentInput {
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim(),
    dateOfBirth: values.dateOfBirth,
    grade: Number(values.grade),
  };
}

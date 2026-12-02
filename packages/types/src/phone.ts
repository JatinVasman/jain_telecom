/**
 * Indian mobile numbers: 10 digits starting with 6, 7, 8 or 9. Users may type them with a
 * +91, 91 or 0 prefix and with spaces, dashes, dots or brackets; all of these are accepted.
 * They are stored in one form, +91 followed by the 10 digits (13 characters).
 */

const SEPARATORS = /[\s\-().]/g;
const TEN_DIGIT_MOBILE = /^[6-9]\d{9}$/;

/** The stored form: +91 and 10 digits */
export const INDIAN_MOBILE_STORED_PATTERN = /^\+91[6-9]\d{9}$/;

export const INDIAN_MOBILE_ERROR =
  'Enter a valid 10-digit Indian mobile number (e.g. 98765 43210), with or without +91.';

/** Returns the number as +91XXXXXXXXXX, or null when it is not a valid Indian mobile number */
export function normalizeIndianMobile(value: string): string | null {
  let digits = value.replace(SEPARATORS, '');
  if (digits.startsWith('+91')) digits = digits.slice(3);
  else if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return TEN_DIGIT_MOBILE.test(digits) ? `+91${digits}` : null;
}

/** "+919876543210" -> "+91 98765 43210"; anything else is returned unchanged */
export function formatIndianMobile(value: string): string {
  return INDIAN_MOBILE_STORED_PATTERN.test(value)
    ? `+91 ${value.slice(3, 8)} ${value.slice(8)}`
    : value;
}

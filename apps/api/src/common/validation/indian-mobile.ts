import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsString, Matches } from 'class-validator';
import {
  INDIAN_MOBILE_ERROR,
  INDIAN_MOBILE_STORED_PATTERN,
  normalizeIndianMobile,
} from '@rental-platform/types';

/**
 * Accepts a 10-digit Indian mobile number typed with or without +91, 91 or 0 and with spaces or
 * dashes, and stores it as +91XXXXXXXXXX. Anything else fails validation with a clear message.
 */
export function IsIndianMobile(): PropertyDecorator {
  return applyDecorators(
    Transform(({ value }) =>
      typeof value === 'string' ? (normalizeIndianMobile(value) ?? value.trim()) : value,
    ),
    IsString({ message: INDIAN_MOBILE_ERROR }),
    Matches(INDIAN_MOBILE_STORED_PATTERN, { message: INDIAN_MOBILE_ERROR }),
  );
}

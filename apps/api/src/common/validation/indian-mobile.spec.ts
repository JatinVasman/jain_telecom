import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { formatIndianMobile, normalizeIndianMobile } from '@rental-platform/types';
import { IsIndianMobile } from './indian-mobile';

class Sample {
  @IsIndianMobile()
  phone!: string;
}

const check = async (phone: unknown) => {
  const dto = plainToInstance(Sample, { phone });
  const errors = await validate(dto);
  return { phone: dto.phone, valid: errors.length === 0 };
};

describe('Indian mobile numbers', () => {
  it.each([
    ['9876543210', '+919876543210'],
    ['98765 43210', '+919876543210'],
    ['+91 98765 43210', '+919876543210'],
    ['+91-98765-43210', '+919876543210'],
    ['919876543210', '+919876543210'],
    ['09876543210', '+919876543210'],
    ['(+91) 6123456789', '+916123456789'],
  ])('accepts %s and stores it as %s', async (input, stored) => {
    expect(normalizeIndianMobile(input)).toBe(stored);
    expect(await check(input)).toEqual({ phone: stored, valid: true });
  });

  it.each([
    ['too short', '98765'],
    ['11 digits', '98765432101'],
    ['12 digits without 91', '123456789012'],
    ['starts with 5', '5876543210'],
    ['foreign number', '+14155552671'],
    ['letters', '98765abc10'],
    ['empty', ''],
    ['+91 with too many digits', '+9198765432100'],
  ])('rejects %s', async (_label, input) => {
    expect(normalizeIndianMobile(input)).toBeNull();
    expect((await check(input)).valid).toBe(false);
  });

  it('rejects a missing number', async () => {
    expect((await check(undefined)).valid).toBe(false);
  });

  it('formats stored numbers for display', () => {
    expect(formatIndianMobile('+919876543210')).toBe('+91 98765 43210');
    expect(formatIndianMobile('020 1234 5678')).toBe('020 1234 5678');
  });
});

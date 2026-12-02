import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { RoleType } from '@rental-platform/types';
import { RegisterDto } from './register.dto';

const base = {
  email: 'new.user@example.com',
  name: 'New User',
  password: 'Password123',
  confirmPassword: 'Password123',
  role: RoleType.CUSTOMER,
  termsAccepted: true,
};

const phoneErrors = async (input: Record<string, unknown>) => {
  const errors = await validate(plainToInstance(RegisterDto, input));
  return errors.filter((e) => e.property === 'phone');
};

describe('RegisterDto phone', () => {
  it('rejects a registration without a mobile number', async () => {
    expect(await phoneErrors(base)).toHaveLength(1);
    expect(await phoneErrors({ ...base, phone: '   ' })).toHaveLength(1);
  });

  it('rejects numbers that are not 10-digit Indian mobiles', async () => {
    expect(await phoneErrors({ ...base, phone: '12345' })).toHaveLength(1);
    expect(await phoneErrors({ ...base, phone: '98765abc10' })).toHaveLength(1);
    expect(await phoneErrors({ ...base, phone: '+9198765432100' })).toHaveLength(1);
    expect(await phoneErrors({ ...base, phone: '+14155552671' })).toHaveLength(1);
  });

  it('accepts the number with or without +91 and stores it as +91 and 10 digits', async () => {
    for (const phone of ['+91 98765-43210', '9876543210', '09876543210']) {
      const dto = plainToInstance(RegisterDto, { ...base, phone });
      expect((await validate(dto)).filter((e) => e.property === 'phone')).toHaveLength(0);
      expect(dto.phone).toBe('+919876543210');
    }
  });

  it('accepts all five public account types', async () => {
    for (const role of [
      RoleType.CUSTOMER,
      RoleType.PRODUCT_OWNER,
      RoleType.PARTNER,
      RoleType.FREELANCER,
      RoleType.JOB_SEEKER,
    ]) {
      const errors = await validate(plainToInstance(RegisterDto, { ...base, role, phone: '9876543210' }));
      expect(errors).toHaveLength(0);
    }
  });
});

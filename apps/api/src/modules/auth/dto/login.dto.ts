import { IsEmail, IsNotEmpty, IsOptional, IsBoolean, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

export class LoginDto {
  @IsEmail({}, { message: 'A valid email address or admin identifier is required' })
  @Transform(({ value }: { value: string }) => {
    const v = value?.trim().toLowerCase();
    if (v === 'admin') return 'admin@jainsolutions.com';
    return v;
  })
  email!: string;

  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  password!: string;

  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean;
}

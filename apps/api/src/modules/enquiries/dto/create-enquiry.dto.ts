import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import {
  CreateEnquiryPayload,
  ENQUIRY_SOURCES,
  ENQUIRY_STATUSES,
  EnquirySource,
  EnquiryStatus,
} from '@rental-platform/types';

const Trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

export class CreateEnquiryDto implements CreateEnquiryPayload {
  @IsIn(ENQUIRY_SOURCES)
  source!: EnquirySource;

  @Trim()
  @IsString()
  @MinLength(2, { message: 'Full name must be at least 2 characters' })
  @MaxLength(100)
  name!: string;

  @Trim()
  @IsEmail({}, { message: 'A valid email address is required' })
  @MaxLength(254)
  email!: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(150)
  company?: string;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Please tell us what you are looking for' })
  @MaxLength(200)
  subject!: string;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Please add some details to your enquiry' })
  @MaxLength(4000, { message: 'Message cannot exceed 4000 characters' })
  message!: string;

  @IsOptional()
  @IsObject()
  details?: Record<string, string>;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}

export class UpdateEnquiryStatusDto {
  @IsIn(ENQUIRY_STATUSES)
  status!: EnquiryStatus;
}

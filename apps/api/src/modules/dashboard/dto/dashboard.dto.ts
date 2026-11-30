import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import {
  AccountStatus,
  ApprovalStatus,
  ProductListingStatus,
  ReferralType,
  TechnicianTaskStatus,
} from '@rental-platform/types';

const Trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

// Only site-relative paths and https URLs: blocks javascript: and data: URLs reaching the UI
const SAFE_URL = /^(\/(?!\/)|https:\/\/)/i;

// ── Customer ──
export class AddAddressDto {
  @IsOptional()
  @IsIn(['HOME', 'OFFICE', 'OTHER'])
  type?: 'HOME' | 'OFFICE' | 'OTHER';

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  label?: string;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Street address is required' })
  @MaxLength(250)
  street!: string;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'City is required' })
  @MaxLength(80)
  city!: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  state?: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(12)
  postalCode?: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  country?: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

export class RequestExtensionDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(365)
  days!: number;
}

export class ReportIssueDto {
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Please describe the issue' })
  @MaxLength(2000)
  issue!: string;
}

// ── Product owner ──
export class AddOwnerProductDto {
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Product name is required' })
  @MaxLength(150)
  name!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  category!: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(10_000_000)
  dailyRate!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100_000_000)
  securityDeposit!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(365)
  minDurationDays!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(3650)
  maxDurationDays!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100_000)
  totalQuantity!: number;

  @Trim()
  @IsString()
  @MaxLength(120)
  location!: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(500, { each: true })
  @Matches(SAFE_URL, { each: true, message: 'Image URLs must start with https://' })
  images?: string[];
}

export class UpdateOwnerProductStatusDto {
  // Owners may only pause or resume a listing; approval belongs to administrators
  @IsIn([ProductListingStatus.ACTIVE, ProductListingStatus.INACTIVE])
  status!: ProductListingStatus.ACTIVE | ProductListingStatus.INACTIVE;
}

export class UpdateRentalRequestDto {
  @IsIn(['ACCEPTED', 'REJECTED'])
  status!: 'ACCEPTED' | 'REJECTED';
}

// ── Partner ──
export class SubmitReferralDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name!: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(150)
  company?: string;

  @Trim()
  @IsEmail({}, { message: 'A valid contact email is required' })
  contactEmail!: string;

  @Trim()
  @IsString()
  @MaxLength(30)
  contactPhone!: string;

  @Trim()
  @IsString()
  @MaxLength(120)
  location!: string;

  @IsEnum(ReferralType)
  referralType!: ReferralType;

  @Trim()
  @IsString()
  @MaxLength(2000)
  description!: string;
}

// ── Technician ──
export class UpdateTaskStatusDto {
  @IsEnum(TechnicianTaskStatus)
  status!: TechnicianTaskStatus;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  serviceNotes?: string;

  @IsOptional()
  @IsBoolean()
  damageReported?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  damageNotes?: string;
}

export class UploadTaskProofDto {
  @IsIn(['before', 'after'])
  type!: 'before' | 'after';

  @IsString()
  @MaxLength(500)
  @Matches(SAFE_URL, { message: 'Image URL must start with https://' })
  imageUrl!: string;
}

// ── Job seeker ──
export class UpdateResumeDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  resumeFilename?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Matches(SAFE_URL, { message: 'Resume URL must start with https://' })
  resumeFileUrl?: string;

  @IsOptional()
  @IsString()
  uploadedAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  headline?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(70)
  yearsOfExperience?: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  skills?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(500)
  portfolioUrl?: string;
}

// ── Admin ──
export class UpdateUserStatusDto {
  @IsEnum(AccountStatus)
  status!: AccountStatus;
}

export class UpdateRoleApprovalDto {
  @IsEnum(ApprovalStatus)
  approvalStatus!: ApprovalStatus;
}

export class ReviewProductDto {
  @IsBoolean()
  approved!: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

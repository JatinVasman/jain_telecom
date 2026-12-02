import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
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
  ReferralStatus,
  ReferralType,
  TechnicianTaskStatus,
  TechnicianTaskType,
} from '@rental-platform/types';
import { IsIndianMobile } from '../../../common/validation/indian-mobile';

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
  @IsInt({ message: 'Daily rate must be a whole number of rupees' })
  @Min(0)
  @Max(10_000_000)
  dailyRate!: number;

  @Type(() => Number)
  @IsInt({ message: 'Security deposit must be a whole number of rupees' })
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
  @IsNotEmpty({ message: 'Location is required' })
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

  @IsIndianMobile()
  contactPhone!: string;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Location is required' })
  @MaxLength(120)
  location!: string;

  @IsEnum(ReferralType)
  referralType!: ReferralType;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Please describe the requirement' })
  @MaxLength(2000)
  description!: string;
}

// ── Technician ──
// Technicians move their own work along; assigning and cancelling belong to administrators
export const TECHNICIAN_SETTABLE_STATUSES = [
  TechnicianTaskStatus.ACCEPTED,
  TechnicianTaskStatus.IN_PROGRESS,
  TechnicianTaskStatus.ON_HOLD,
  TechnicianTaskStatus.COMPLETED,
] as const;

export class UpdateTaskStatusDto {
  @IsIn(TECHNICIAN_SETTABLE_STATUSES, {
    message: 'Status must be ACCEPTED, IN_PROGRESS, ON_HOLD or COMPLETED',
  })
  status!: (typeof TECHNICIAN_SETTABLE_STATUSES)[number];

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  serviceNotes?: string;

  @IsOptional()
  @IsBoolean()
  damageReported?: boolean;

  @Trim()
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
  @IsInt({ message: 'Years of experience must be a whole number' })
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
  @Matches(SAFE_URL, { message: 'Portfolio URL must start with https://' })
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

export class ReviewListingDto {
  @IsBoolean()
  approved!: boolean;

  // Required when rejecting, so the owner knows what to fix
  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class UpdateReferralDto {
  @IsOptional()
  @IsEnum(ReferralStatus)
  status?: ReferralStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Commission must be a whole number of rupees' })
  @Min(0)
  @Max(10_000_000)
  commissionAmount?: number;

  @IsOptional()
  @IsIn(['UNPAID', 'PROCESSING', 'PAID'])
  payoutStatus?: 'UNPAID' | 'PROCESSING' | 'PAID';

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  adminNotes?: string;
}

export class CreateTaskDto {
  @IsEnum(TechnicianTaskType)
  taskType!: TechnicianTaskType;

  @IsIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
  priority!: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Customer name is required' })
  @MaxLength(150)
  customerName!: string;

  @IsIndianMobile()
  customerPhone!: string;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Site address is required' })
  @MaxLength(300)
  customerAddress!: string;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Equipment name is required' })
  @MaxLength(150)
  productName!: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  productSerial?: string;

  @IsDateString({}, { message: 'Choose a valid date and time' })
  scheduledAt!: string;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Instructions are required' })
  @MaxLength(2000)
  instructions!: string;

  @IsOptional()
  @IsUUID('all', { message: 'Choose a technician from the list' })
  technicianId?: string;
}

export class UpdateTaskDto {
  // null removes the current technician
  @IsOptional()
  @IsUUID('all', { message: 'Choose a technician from the list' })
  technicianId?: string | null;

  // Administrators cancel a task or reopen a cancelled one
  @IsOptional()
  @IsIn([TechnicianTaskStatus.ASSIGNED, TechnicianTaskStatus.CANCELLED])
  status?: TechnicianTaskStatus.ASSIGNED | TechnicianTaskStatus.CANCELLED;

  @IsOptional()
  @IsDateString({}, { message: 'Choose a valid date and time' })
  scheduledAt?: string;
}

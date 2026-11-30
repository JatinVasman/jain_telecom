import {
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Enquiry } from '@prisma/client';
import { randomInt, randomUUID } from 'crypto';
import { CreateEnquiryResponse, EnquiryItem, EnquiryStatus } from '@rental-platform/types';
import { PrismaService } from '../../database/prisma.service';
import { EmailService } from '../auth/email.service';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';

const MAX_IN_MEMORY = 500;
const MAX_DETAILS = 15;
// No look-alike characters (0/O, 1/I/L), so codes are easy to read out over the phone
const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

@Injectable()
export class EnquiriesService {
  private readonly logger = new Logger(EnquiriesService.name);

  // Development fallback when PostgreSQL is not running
  private memory: EnquiryItem[] = [];

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  async create(dto: CreateEnquiryDto): Promise<CreateEnquiryResponse> {
    const referenceCode = this.generateReferenceCode();
    const response = {
      referenceCode,
      message: 'Thank you! Your enquiry has been received. Our team will contact you shortly.',
    };

    // Give bots a normal-looking answer without storing anything
    if (dto.website) return response;

    const data = {
      source: dto.source,
      name: dto.name,
      email: dto.email.toLowerCase(),
      phone: dto.phone || undefined,
      company: dto.company || undefined,
      subject: dto.subject,
      message: dto.message,
      details: this.cleanDetails(dto.details),
    };

    if (await this.isDatabaseReady()) {
      try {
        await this.prisma.enquiry.create({ data: { ...data, referenceCode } });
        this.notifyStaff({ ...data, referenceCode });
        return response;
      } catch (err: unknown) {
        this.handleDatabaseFailure('create enquiry', err);
      }
    }

    this.memory.unshift({
      ...data,
      id: randomUUID(),
      referenceCode,
      status: 'NEW',
      createdAt: new Date().toISOString(),
    });
    this.memory.length = Math.min(this.memory.length, MAX_IN_MEMORY);
    this.notifyStaff({ ...data, referenceCode });
    return response;
  }

  /** Saved first and never awaited: a mail outage must not lose or delay an enquiry */
  private notifyStaff(enquiry: Parameters<EmailService['sendEnquiryNotification']>[1]): void {
    const to = this.configService.get<string>('email.enquiryNotifyEmail');
    if (to) void this.emailService.sendEnquiryNotification(to, enquiry);
  }

  async findAll(): Promise<EnquiryItem[]> {
    if (await this.isDatabaseReady()) {
      try {
        const rows = await this.prisma.enquiry.findMany({
          orderBy: { createdAt: 'desc' },
          take: 200,
        });
        return rows.map((row) => this.toItem(row));
      } catch (err: unknown) {
        this.handleDatabaseFailure('list enquiries', err);
      }
    }
    return this.memory;
  }

  async updateStatus(id: string, status: EnquiryStatus): Promise<EnquiryItem> {
    if (await this.isDatabaseReady()) {
      try {
        const { count } = await this.prisma.enquiry.updateMany({ where: { id }, data: { status } });
        if (count > 0) {
          return this.toItem(await this.prisma.enquiry.findUniqueOrThrow({ where: { id } }));
        }
      } catch (err: unknown) {
        this.handleDatabaseFailure('update enquiry', err);
      }
    }

    const item = this.memory.find((e) => e.id === id);
    if (!item) throw new NotFoundException('Enquiry not found');
    item.status = status;
    return item;
  }

  private toItem(row: Enquiry): EnquiryItem {
    return {
      id: row.id,
      referenceCode: row.referenceCode,
      source: row.source,
      status: row.status,
      name: row.name,
      email: row.email,
      phone: row.phone ?? undefined,
      company: row.company ?? undefined,
      subject: row.subject,
      message: row.message,
      details: (row.details as Record<string, string> | null) ?? undefined,
      createdAt: row.createdAt.toISOString(),
    };
  }

  private cleanDetails(details?: Record<string, unknown>): Record<string, string> | undefined {
    const entries = Object.entries(details ?? {})
      .filter((entry): entry is [string, string] => typeof entry[1] === 'string' && !!entry[1].trim())
      .slice(0, MAX_DETAILS)
      .map(([key, value]) => [key.slice(0, 50), value.trim().slice(0, 300)]);
    return entries.length > 0 ? Object.fromEntries(entries) : undefined;
  }

  private generateReferenceCode(): string {
    const code = Array.from({ length: 8 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]);
    return `ENQ-${code.join('')}`;
  }

  private get isProduction(): boolean {
    return this.configService.get<string>('nodeEnv') === 'production';
  }

  // Never accept an enquiry in production that would be lost on restart
  private async isDatabaseReady(): Promise<boolean> {
    const healthy = await this.prisma.isHealthy();
    if (!healthy && this.isProduction) throw this.unavailable();
    return healthy;
  }

  private handleDatabaseFailure(operation: string, err: unknown): void {
    this.logger.error(`Failed to ${operation}: ${(err as Error).message}`);
    if (this.isProduction) throw this.unavailable();
  }

  private unavailable(): ServiceUnavailableException {
    return new ServiceUnavailableException(
      'We could not save your enquiry right now. Please try again in a few minutes.',
    );
  }
}

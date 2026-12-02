import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ReferralType, TechnicianTaskType } from '@rental-platform/types';
import {
  AddOwnerProductDto,
  CreateTaskDto,
  SubmitReferralDto,
  UpdateTaskStatusDto,
} from './dashboard.dto';

const errorsFor = async <T extends object>(cls: new () => T, input: object) =>
  (await validate(plainToInstance(cls, input))).map((e) => e.property);

describe('portal input rules', () => {
  const referral = {
    name: 'Nexus Infra',
    contactEmail: 'lead@example.com',
    contactPhone: '98765 43210',
    location: 'Mumbai',
    referralType: ReferralType.BUSINESS_LEAD,
    description: 'Needs cameras',
  };

  it('requires a valid Indian mobile for a referral contact and stores it as +91', async () => {
    expect(await errorsFor(SubmitReferralDto, referral)).toEqual([]);
    expect(plainToInstance(SubmitReferralDto, referral).contactPhone).toBe('+919876543210');
    expect(await errorsFor(SubmitReferralDto, { ...referral, contactPhone: '12345' })).toEqual([
      'contactPhone',
    ]);
  });

  it('requires a description and location for a referral', async () => {
    expect(
      await errorsFor(SubmitReferralDto, { ...referral, description: '  ', location: '' }),
    ).toEqual(expect.arrayContaining(['description', 'location']));
  });

  it('does not let technicians cancel or reassign their own tasks', async () => {
    expect(await errorsFor(UpdateTaskStatusDto, { status: 'COMPLETED' })).toEqual([]);
    expect(await errorsFor(UpdateTaskStatusDto, { status: 'CANCELLED' })).toEqual(['status']);
    expect(await errorsFor(UpdateTaskStatusDto, { status: 'ASSIGNED' })).toEqual(['status']);
  });

  it('checks the site contact number and date on new tasks', async () => {
    const task = {
      taskType: TechnicianTaskType.DELIVERY,
      priority: 'MEDIUM',
      customerName: 'Kavita',
      customerPhone: '+91 98450 12345',
      customerAddress: 'Hadapsar, Pune',
      productName: 'Router',
      scheduledAt: '2026-12-05T10:00:00+05:30',
      instructions: 'Deliver and install',
    };
    expect(await errorsFor(CreateTaskDto, task)).toEqual([]);
    expect(
      await errorsFor(CreateTaskDto, { ...task, customerPhone: '0201234567', scheduledAt: 'soon' }),
    ).toEqual(expect.arrayContaining(['customerPhone', 'scheduledAt']));
  });

  it('takes listing prices in whole rupees', async () => {
    const listing = {
      name: 'Generator',
      category: 'Power',
      dailyRate: 1500,
      securityDeposit: 5000,
      minDurationDays: 1,
      maxDurationDays: 30,
      totalQuantity: 2,
      location: 'Pune',
    };
    expect(await errorsFor(AddOwnerProductDto, listing)).toEqual([]);
    expect(await errorsFor(AddOwnerProductDto, { ...listing, dailyRate: 1500.5 })).toEqual([
      'dailyRate',
    ]);
  });
});

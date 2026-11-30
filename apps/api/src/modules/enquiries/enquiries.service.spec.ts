import { NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { EmailService } from '../auth/email.service';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';
import { EnquiriesService } from './enquiries.service';

const enquiry: CreateEnquiryDto = {
  source: 'CONTACT',
  name: 'Test Customer',
  email: 'Customer@Example.com',
  subject: 'PoE switch',
  message: 'Need 4 units for a site in Pune',
  details: { Quantity: '4', Empty: '  ' },
};

function createService(nodeEnv: string) {
  const prisma = { isHealthy: jest.fn().mockResolvedValue(false) } as unknown as PrismaService;
  const config = new ConfigService({ nodeEnv, email: { enquiryNotifyEmail: 'sales@example.com' } });
  const email = { sendEnquiryNotification: jest.fn().mockResolvedValue(true) };
  const service = new EnquiriesService(prisma, config, email as unknown as EmailService);
  return Object.assign(service, { email });
}

describe('EnquiriesService', () => {
  it('stores an enquiry and returns its reference code', async () => {
    const service = createService('test');
    const { referenceCode } = await service.create({ ...enquiry });
    expect(referenceCode).toMatch(/^ENQ-[2-9A-Z]{8}$/);

    const [stored] = await service.findAll();
    expect(stored).toMatchObject({
      referenceCode,
      status: 'NEW',
      email: 'customer@example.com',
      details: { Quantity: '4' },
    });
    expect(service.email.sendEnquiryNotification).toHaveBeenCalledWith(
      'sales@example.com',
      expect.objectContaining({ referenceCode, subject: 'PoE switch' }),
    );
  });

  it('silently discards honeypot submissions', async () => {
    const service = createService('test');
    await service.create({ ...enquiry, website: 'http://spam.example' });
    expect(await service.findAll()).toHaveLength(0);
    expect(service.email.sendEnquiryNotification).not.toHaveBeenCalled();
  });

  it('updates status and rejects unknown ids', async () => {
    const service = createService('test');
    await service.create({ ...enquiry });
    const [stored] = await service.findAll();
    expect((await service.updateStatus(stored!.id, 'QUOTED')).status).toBe('QUOTED');
    await expect(service.updateStatus('missing', 'CLOSED')).rejects.toThrow(NotFoundException);
  });

  it('refuses to accept enquiries in production without a database', async () => {
    await expect(createService('production').create({ ...enquiry })).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});

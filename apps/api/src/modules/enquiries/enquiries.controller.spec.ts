import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';

async function invalidFields(payload: Record<string, unknown>): Promise<string[]> {
  const errors = await validate(plainToInstance(CreateEnquiryDto, payload));
  return errors.map((e) => e.property).sort();
}

const valid = {
  source: 'CATEGORY',
  name: 'Test Customer',
  email: 'customer@example.com',
  subject: 'CCTV',
  message: 'Need 8 dome cameras',
};

describe('CreateEnquiryDto', () => {
  it('accepts a valid enquiry', async () => {
    expect(await invalidFields(valid)).toEqual([]);
  });

  it('rejects missing, blank and malformed fields', async () => {
    expect(
      await invalidFields({ source: 'OTHER', name: ' ', email: 'nope', subject: '', message: 42 }),
    ).toEqual(['email', 'message', 'name', 'source', 'subject']);
  });

  it('rejects oversized messages', async () => {
    expect(await invalidFields({ ...valid, message: 'x'.repeat(4001) })).toEqual(['message']);
  });
});

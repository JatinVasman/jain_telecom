import { ConfigService } from '@nestjs/config';
import { EmailService } from './email.service';

function createService(email: Record<string, unknown>) {
  return new EmailService(
    new ConfigService({
      nodeEnv: 'test',
      webUrl: 'https://shop.example.com',
      email: { fromEmail: 'shop@example.com', fromName: 'Jain Solutions', ...email },
    }),
  );
}

describe('EmailService over Resend', () => {
  const resend = { provider: 'resend', resendApiKey: 're_test' };
  let fetchMock: jest.SpyInstance;

  const respondWith = (status: number, body: unknown) =>
    fetchMock.mockImplementation(async () => new Response(JSON.stringify(body), { status }));

  const sentRequest = () => {
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    return {
      url,
      method: init.method,
      signal: init.signal,
      authorization: new Headers(init.headers).get('authorization'),
      body: JSON.parse(init.body as string) as Record<string, unknown>,
    };
  };

  beforeEach(() => {
    fetchMock = jest.spyOn(globalThis, 'fetch');
    respondWith(200, { id: 'email-1' });
  });

  afterEach(() => jest.restoreAllMocks());

  it('delivers the verification link with escaped HTML', async () => {
    const sent = await createService(resend).sendVerificationEmail(
      'a@example.com',
      '<b>Eve</b>',
      'tok123',
    );
    expect(sent).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const request = sentRequest();
    expect(request.url).toBe('https://api.resend.com/emails');
    expect(request.method).toBe('POST');
    expect(request.authorization).toBe('Bearer re_test');
    expect(request.signal).toBeInstanceOf(AbortSignal);
    expect(request.body).toMatchObject({
      from: 'Jain Solutions <shop@example.com>',
      to: 'a@example.com',
    });
    expect(request.body.text).toContain('https://shop.example.com/verify-email?token=tok123');
    expect(request.body.html).toContain('https://shop.example.com/verify-email?token=tok123');
    expect(request.body.html).toContain('&lt;b&gt;Eve&lt;/b&gt;');
  });

  it('keeps visitor input out of the message headers', async () => {
    await createService(resend).sendEnquiryNotification('sales@example.com', {
      referenceCode: 'ENQ-TEST',
      name: 'Eve\r\nBcc: victim@example.com',
      email: 'eve@example.com',
      subject: 'Switches\r\nBcc: victim@example.com',
      message: 'Hi',
    });
    const { body } = sentRequest();
    expect(body).toMatchObject({
      to: 'sales@example.com',
      reply_to: 'eve@example.com',
      subject: 'New enquiry ENQ-TEST: Switches Bcc: victim@example.com',
    });
    expect(body.bcc).toBeUndefined();
  });

  it('reports failure when Resend rejects the message', async () => {
    respondWith(401, { statusCode: 401, name: 'invalid_api_key', message: 'API key is invalid' });
    expect(await createService(resend).sendPasswordResetEmail('a@example.com', 'A', 't')).toBe(
      false,
    );
  });

  it('reports failure when Resend cannot be reached', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    expect(await createService(resend).sendPasswordResetEmail('a@example.com', 'A', 't')).toBe(
      false,
    );
  });

  it('sends nothing with the console provider', async () => {
    expect(await createService({ provider: 'console' }).sendTestEmail('a@example.com')).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects incomplete or unknown configuration at startup', () => {
    expect(() => createService({ provider: 'resend' })).toThrow('RESEND_API_KEY');
    expect(() => createService({ ...resend, fromEmail: undefined })).toThrow('EMAIL_FROM');
    expect(() => createService({ provider: 'smtp' })).toThrow('EMAIL_PROVIDER');
  });
});

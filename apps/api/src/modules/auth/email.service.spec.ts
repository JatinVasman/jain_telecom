import { ConfigService } from '@nestjs/config';
import { AddressInfo, createServer, Server, Socket } from 'net';
import { EmailService } from './email.service';

/** Minimal SMTP server that records credentials and messages; optionally rejects sign-in. */
function startSmtpServer(rejectAuth = false) {
  const received = { auth: [] as string[], recipients: [] as string[], messages: [] as string[] };
  const sockets = new Set<Socket>();
  const server: Server = createServer((socket) => {
    sockets.add(socket);
    let buffer = '';
    let inData = false;
    const reply = (line: string) => socket.write(`${line}\r\n`);
    socket.on('error', () => undefined);
    reply('220 test ESMTP');
    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      for (;;) {
        const terminator = inData ? '\r\n.\r\n' : '\r\n';
        const end = buffer.indexOf(terminator);
        if (end < 0) return;
        const line = buffer.slice(0, end);
        buffer = buffer.slice(end + terminator.length);
        if (inData) {
          received.messages.push(line);
          inData = false;
          reply('250 queued');
        } else if (/^EHLO/i.test(line)) {
          reply('250-test');
          reply('250 AUTH PLAIN');
        } else if (/^AUTH PLAIN /i.test(line)) {
          received.auth.push(Buffer.from(line.slice(11), 'base64').toString());
          reply(rejectAuth ? '535 5.7.8 Invalid credentials' : '235 OK');
        } else if (/^RCPT TO/i.test(line)) {
          received.recipients.push(line);
          reply('250 OK');
        } else if (/^DATA/i.test(line)) {
          inData = true;
          reply('354 go ahead');
        } else if (/^QUIT/i.test(line)) {
          reply('221 bye');
          socket.end();
        } else {
          reply('250 OK');
        }
      }
    });
  });
  return new Promise<{ port: number; received: typeof received; stop: () => void }>((resolve) => {
    server.listen(0, '127.0.0.1', () =>
      resolve({
        port: (server.address() as AddressInfo).port,
        received,
        stop: () => {
          sockets.forEach((s) => s.destroy());
          server.close();
        },
      }),
    );
  });
}

function createService(email: Record<string, unknown>) {
  return new EmailService(
    new ConfigService({
      nodeEnv: 'test',
      webUrl: 'https://shop.example.com',
      email: { fromEmail: 'shop@example.com', fromName: 'Jain Solutions', ...email },
    }),
  );
}

describe('EmailService over SMTP', () => {
  it('authenticates and delivers the verification link with escaped HTML', async () => {
    const smtp = await startSmtpServer();
    const service = createService({
      provider: 'smtp',
      smtpHost: '127.0.0.1',
      smtpPort: smtp.port,
      smtpUser: 'shop@example.com',
      smtpPass: 'app-password',
    });
    try {
      const sent = await service.sendVerificationEmail('a@example.com', '<b>Eve</b>', 'tok123');
      expect(sent).toBe(true);
      expect(smtp.received.auth[0]).toBe('\0shop@example.com\0app-password');
      expect(smtp.received.recipients).toEqual(['RCPT TO:<a@example.com>']);

      const message = (smtp.received.messages[0] ?? '').replace(/=\r\n/g, '').replace(/=3D/g, '=');
      expect(message).toContain('From: Jain Solutions <shop@example.com>');
      expect(message).toContain('https://shop.example.com/verify-email?token=tok123');
      expect(message).toContain('&lt;b&gt;Eve&lt;/b&gt;');
    } finally {
      service.onModuleDestroy();
      smtp.stop();
    }
  });

  it('keeps visitor input out of the message headers', async () => {
    const smtp = await startSmtpServer();
    const service = createService({ provider: 'smtp', smtpHost: '127.0.0.1', smtpPort: smtp.port });
    try {
      await service.sendEnquiryNotification('sales@example.com', {
        referenceCode: 'ENQ-TEST',
        name: 'Eve\r\nBcc: victim@example.com',
        email: 'eve@example.com',
        subject: 'Switches\r\nBcc: victim@example.com',
        message: 'Hi',
      });
      const headers = (smtp.received.messages[0] ?? '').split('\r\n\r\n')[0] ?? '';
      expect(headers).toContain('eve@example.com');
      expect(headers).not.toMatch(/^Bcc:/im);
      expect(headers.replace(/\r\n\s/g, ' ')).toContain(
        'Subject: New enquiry ENQ-TEST: Switches Bcc: victim@example.com',
      );
      expect(smtp.received.recipients).toEqual(['RCPT TO:<sales@example.com>']);
    } finally {
      service.onModuleDestroy();
      smtp.stop();
    }
  });

  it('reports failure when the server rejects the credentials', async () => {
    const smtp = await startSmtpServer(true);
    const service = createService({
      provider: 'smtp',
      smtpHost: '127.0.0.1',
      smtpPort: smtp.port,
      smtpUser: 'shop@example.com',
      smtpPass: 'wrong',
    });
    try {
      expect(await service.sendPasswordResetEmail('a@example.com', 'A', 't')).toBe(false);
      expect(smtp.received.messages).toHaveLength(0);
    } finally {
      service.onModuleDestroy();
      smtp.stop();
    }
  });

  it('requires TLS for remote servers', () => {
    const remote = createService({ provider: 'smtp', smtpHost: 'smtp.example.com', smtpPort: 587 });
    const options = (port: number) =>
      (
        createService({ provider: 'smtp', smtpHost: 'smtp.example.com', smtpPort: port }) as unknown as {
          transporter: { options: { secure: boolean; requireTLS: boolean } };
        }
      ).transporter.options;
    expect(options(587)).toMatchObject({ secure: false, requireTLS: true });
    expect(options(465)).toMatchObject({ secure: true });
    remote.onModuleDestroy();
  });

  it('rejects incomplete configuration at startup', () => {
    expect(() => createService({ provider: 'smtp' })).toThrow('SMTP_HOST');
    expect(() =>
      createService({ provider: 'smtp', smtpHost: 'smtp.example.com', smtpUser: 'a' }),
    ).toThrow('SMTP_USER and SMTP_PASS');
  });
});

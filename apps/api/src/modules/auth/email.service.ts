import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';

const SMTP_TIMEOUT_MS = 15_000;

export interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: { name: string; address: string };
}

export interface IEmailService {
  sendVerificationEmail(to: string, name: string, token: string): Promise<boolean>;
  sendPasswordResetEmail(to: string, name: string, token: string): Promise<boolean>;
  sendRoleStatusNotification(to: string, name: string, role: string, status: string): Promise<boolean>;
}

/** User-supplied values must never be interpolated into email HTML unescaped. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

@Injectable()
export class EmailService implements IEmailService, OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EmailService.name);
  private readonly webUrl: string;
  private readonly fromEmail: string;
  private readonly fromName: string;
  private readonly provider: string;
  private readonly transporter: Transporter | null;

  constructor(private readonly configService: ConfigService) {
    this.webUrl = this.configService.get<string>('webUrl', 'http://localhost:3000');
    this.fromEmail = this.configService.get<string>('email.fromEmail', 'noreply@jainsolutions.local');
    this.fromName = this.configService.get<string>('email.fromName', 'Jain Solutions Marketplace');
    this.provider = this.configService.get<string>('email.provider', 'console');
    this.transporter = this.provider === 'smtp' ? this.createSmtpTransport() : null;
  }

  private createSmtpTransport(): Transporter {
    const host = this.configService.get<string>('email.smtpHost');
    const user = this.configService.get<string>('email.smtpUser');
    const pass = this.configService.get<string>('email.smtpPass');
    const port = this.configService.get<number>('email.smtpPort', 587);

    if (!host) throw new Error('SMTP_HOST is required when EMAIL_PROVIDER=smtp');
    if (!!user !== !!pass) throw new Error('SMTP_USER and SMTP_PASS must be set together');

    // Port 465 is TLS from the first byte; other ports must upgrade with STARTTLS, so passwords
    // and messages are never sent in clear text (a mail catcher on this machine is exempt).
    const secure = port === 465;
    const isLoopback = ['localhost', '127.0.0.1', '::1'].includes(host);

    return createTransport({
      host,
      port,
      secure,
      requireTLS: !secure && !isLoopback,
      auth: user && pass ? { user, pass } : undefined,
      pool: true,
      connectionTimeout: SMTP_TIMEOUT_MS,
      greetingTimeout: SMTP_TIMEOUT_MS,
      socketTimeout: SMTP_TIMEOUT_MS,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
  }

  onModuleInit(): void {
    if (!this.transporter) {
      if (this.configService.get<string>('nodeEnv') === 'production') {
        this.logger.error('EMAIL_PROVIDER is not "smtp": no emails will be delivered.');
      }
      return;
    }
    // Reported at startup without blocking it, so a bad password is noticed before a customer is
    void this.transporter.verify().then(
      () => this.logger.log('SMTP connection verified'),
      (err: unknown) => this.logger.error(`SMTP connection failed: ${(err as Error).message}`),
    );
  }

  onModuleDestroy(): void {
    this.transporter?.close();
  }

  async sendVerificationEmail(to: string, name: string, token: string): Promise<boolean> {
    const verificationUrl = `${this.webUrl}/verify-email?token=${encodeURIComponent(token)}`;
    const subject = 'Verify your email — Jain Solutions Marketplace';
    const text = `Hello ${name},\n\nThank you for signing up for Jain Solutions Marketplace. Please verify your email by clicking the link below (valid for 24 hours):\n\n${verificationUrl}\n\nIf you did not create this account, please ignore this message.\n\nBest regards,\nJain Solutions Team`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #0f172a; margin-top: 0;">Verify your email address</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">Hello <strong>${escapeHtml(name)}</strong>,</p>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">
          Thank you for joining Jain Solutions — your unified equipment rental marketplace. Please confirm your email address to activate your account.
        </p>
        <div style="margin: 32px 0;">
          <a href="${verificationUrl}" style="background-color: #0d9488; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; display: inline-block;">
            Verify Email Address
          </a>
        </div>
        <p style="color: #64748b; font-size: 13px; line-height: 1.4;">
          This link will expire in 24 hours. If the button above does not work, copy and paste this link into your browser:<br />
          <a href="${verificationUrl}" style="color: #0d9488; word-break: break-all;">${verificationUrl}</a>
        </p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="color: #94a3b8; font-size: 12px;">If you did not register for Jain Solutions, you can safely ignore this email.</p>
      </div>
    `;

    return this.dispatchEmail({ to, subject, text, html });
  }

  async sendPasswordResetEmail(to: string, name: string, token: string): Promise<boolean> {
    const resetUrl = `${this.webUrl}/reset-password?token=${encodeURIComponent(token)}`;
    const subject = 'Reset your password — Jain Solutions Marketplace';
    const text = `Hello ${name},\n\nWe received a request to reset your password. You can set a new password by clicking the link below (valid for 1 hour):\n\n${resetUrl}\n\nIf you did not request a password reset, no action is needed.\n\nBest regards,\nJain Solutions Team`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #0f172a; margin-top: 0;">Password Reset Request</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">Hello <strong>${escapeHtml(name)}</strong>,</p>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">
          We received a request to reset your password for your Jain Solutions account.
        </p>
        <div style="margin: 32px 0;">
          <a href="${resetUrl}" style="background-color: #0d9488; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p style="color: #64748b; font-size: 13px; line-height: 1.4;">
          This link is single-use and will expire in 1 hour. If you did not request this, please disregard this message. Your current password will remain unchanged.
        </p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="color: #94a3b8; font-size: 12px;">Security notice: Jain Solutions staff will never ask you for your password or reset link.</p>
      </div>
    `;

    return this.dispatchEmail({ to, subject, text, html });
  }

  async sendRoleStatusNotification(
    to: string,
    name: string,
    role: string,
    status: string,
  ): Promise<boolean> {
    const subject = `Role Application Update: ${role} — Jain Solutions`;
    const text = `Hello ${name},\n\nYour application for the role of ${role} has been updated to: ${status}.\n\nLog in to your account at ${this.webUrl}/login to view details.\n\nBest regards,\nJain Solutions Team`;
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #0f172a; margin-top: 0;">Role Status Update</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">Hello <strong>${escapeHtml(name)}</strong>,</p>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">
          Your requested access for <strong>${role}</strong> is currently: <strong>${status}</strong>.
        </p>
        <div style="margin: 24px 0;">
          <a href="${this.webUrl}/login" style="background-color: #0d9488; color: #ffffff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 600; display: inline-block;">
            Access Your Portal
          </a>
        </div>
      </div>
    `;

    return this.dispatchEmail({ to, subject, text, html });
  }

  /** Tells staff about a new enquiry. Replying to the message answers the customer. */
  async sendEnquiryNotification(
    to: string,
    enquiry: {
      referenceCode: string;
      name: string;
      email: string;
      phone?: string;
      company?: string;
      subject: string;
      message: string;
      details?: Record<string, string>;
    },
  ): Promise<boolean> {
    const rows = Object.entries({
      Reference: enquiry.referenceCode,
      Name: enquiry.name,
      Email: enquiry.email,
      Phone: enquiry.phone,
      Company: enquiry.company,
      ...enquiry.details,
    }).filter((row): row is [string, string] => !!row[1]);

    return this.dispatchEmail({
      to,
      replyTo: { name: enquiry.name, address: enquiry.email },
      subject: `New enquiry ${enquiry.referenceCode}: ${enquiry.subject}`,
      text: `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${enquiry.message}`,
      html: `
      <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #0f172a; margin-top: 0;">${escapeHtml(enquiry.subject)}</h2>
        <table style="font-size: 14px; color: #475569;">${rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding: 2px 16px 2px 0;"><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v)}</td></tr>`,
          )
          .join('')}</table>
        <p style="color: #0f172a; font-size: 15px; line-height: 1.5; white-space: pre-wrap;">${escapeHtml(enquiry.message)}</p>
      </div>`,
    });
  }

  async sendTestEmail(to: string): Promise<boolean> {
    const text = 'Your Jain Solutions email settings are working.';
    return this.dispatchEmail({ to, subject: 'SMTP test — Jain Solutions', text, html: `<p>${text}</p>` });
  }

  private async dispatchEmail(email: EmailOptions): Promise<boolean> {
    // Header and log lines stay on one line whatever a visitor typed
    const options = { ...email, subject: email.subject.replace(/\s+/g, ' ').trim() };
    try {
      if (this.transporter) {
        await this.transporter.sendMail({
          from: { name: this.fromName, address: this.fromEmail },
          to: options.to,
          replyTo: options.replyTo,
          subject: options.subject,
          text: options.text,
          html: options.html,
        });
        this.logger.log(`Email sent to ${options.to}: "${options.subject}"`);
        return true;
      }

      // Safe development/local console provider:
      this.logger.log(
        `[Email Dispatch (${this.provider})] To: ${options.to} | Subject: "${options.subject}" | From: ${this.fromName} <${this.fromEmail}>`,
      );

      // Local development has no inbox, so print the message (with its link). Never in production.
      if (this.configService.get<string>('nodeEnv') === 'development') {
        this.logger.log(`[Email Body]\n${options.text}`);
      }
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}: ${(error as Error).message}`);
      return false;
    }
  }
}

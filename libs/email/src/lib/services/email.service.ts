import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'localhost',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendOtpEmail(email: string, otpCode: string): Promise<void> {
    await this.transporter.sendMail({
      from: process.env.FROM_EMAIL || 'noreply@healthcare-assessment.com',
      to: email,
      subject: 'OTP Verification - Healthcare Assessment',
      html: `
        <h2>Email Verification</h2>
        <p>Your OTP code is: <strong>${otpCode}</strong></p>
        <p>This code will expire in 10 minutes.</p>
      `,
    });
  }

  async sendWelcomeEmail(email: string, fullName: string): Promise<void> {
    await this.transporter.sendMail({
      from: process.env.FROM_EMAIL || 'noreply@healthcare-assessment.com',
      to: email,
      subject: 'Welcome to Healthcare Assessment',
      html: `
        <h2>Welcome ${fullName}!</h2>
        <p>Your registration has been completed successfully.</p>
        <p>You can now sign in to your account.</p>
      `,
    });
  }

async sendPasswordResetEmail(email: string, link: string,otpCode:string): Promise<void> {
  const subject = 'Set Your Password';
  const from = process.env.FROM_EMAIL || 'noreply@healthcare-assessment.com';

  const htmlContent = `
  <!DOCTYPE html>
  <html lang="en">
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <p>Hello,</p>

      <p>You’ve been invited to the platform. Click below to set your password:</p>

      <p>
        <a 
          href="${link}" 
          target="_blank" 
          style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: #ffffff; text-decoration: none; border-radius: 5px; font-weight: bold;"
        >
          Set Password
        </a>
      </p>

      <p style="margin-top: 20px;">This link will expire in <strong>1 hour</strong>.</p>

      <h2 style="margin-top: 30px;">Email Verification</h2>

      <p>Your OTP code is:</p>
      <p style="font-size: 18px; font-weight: bold; color: #000;">${otpCode}</p>

      <p>This code will expire in <strong>10 minutes</strong>.</p>
    </body>
  </html>
`;

 console.log('Email sent:', email);
  try {
    const info = await this.transporter.sendMail({
      from,
      to: email,
      subject,
      html: htmlContent
    });
    console.log('Email sent:', info.messageId);
  } catch (err) {
    console.error('Failed to send email:', err);
  }
}



}

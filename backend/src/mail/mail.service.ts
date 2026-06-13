import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Order } from '../orders/schemas/order.schema';
import {
  adminOrderPlaced,
  customerOrderPlaced,
  customerStatusChanged,
} from './mail.templates';

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private from: string;
  private adminEmail: string;
  private storeUrl: string;

  constructor(private config: ConfigService) {
    this.from = this.config.get<string>('MAIL_FROM') || 'BeautyNestBD <no-reply@beautynestbd.com>';
    this.adminEmail =
      this.config.get<string>('MAIL_ADMIN') ||
      this.config.get<string>('ADMIN_EMAIL') ||
      '';
    this.storeUrl = this.config.get<string>('STORE_URL') || 'http://localhost:3000';
  }

  async onModuleInit() {
    const host = this.config.get<string>('SMTP_HOST');
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASS');

    if (!host || !user || !pass) {
      this.logger.warn('SMTP not configured — order emails will be skipped. Set SMTP_* in .env');
      return;
    }

    this.transporter = nodemailer.createTransport({
      host,
      port: Number(this.config.get<string>('SMTP_PORT') || 587),
      secure: this.config.get<string>('SMTP_SECURE') === 'true',
      auth: { user, pass },
      pool: true, // reuse connections for reliability
      maxConnections: 3,
    });

    try {
      await this.transporter.verify();
      this.logger.log('✅ SMTP connection verified — order emails enabled');
    } catch (err: any) {
      this.logger.error(`SMTP verification failed: ${err?.message}. Emails will be skipped.`);
      this.transporter = null;
    }
  }

  /** Core sender — never throws; logs and returns success flag. */
  private async send(to: string, subject: string, html: string): Promise<boolean> {
    if (!this.transporter || !to) return false;
    try {
      await this.transporter.sendMail({ from: this.from, to, subject, html });
      this.logger.log(`📧 Sent "${subject}" → ${to}`);
      return true;
    } catch (err: any) {
      this.logger.error(`Failed to send "${subject}" → ${to}: ${err?.message}`);
      return false;
    }
  }

  /** Fire-and-forget: customer confirmation + admin notification on new order. */
  notifyOrderPlaced(order: Order, customerEmail?: string) {
    if (customerEmail) {
      const mail = customerOrderPlaced(order, this.storeUrl);
      void this.send(customerEmail, mail.subject, mail.html);
    }
    if (this.adminEmail) {
      const mail = adminOrderPlaced(order, this.storeUrl);
      void this.send(this.adminEmail, mail.subject, mail.html);
    }
  }

  /** Fire-and-forget: customer notification when order status changes. */
  notifyStatusChanged(order: Order, customerEmail?: string) {
    if (!customerEmail) return;
    const mail = customerStatusChanged(order, this.storeUrl);
    void this.send(customerEmail, mail.subject, mail.html);
  }
}

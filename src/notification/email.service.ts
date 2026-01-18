import { MailerService } from '@nestjs-modules/mailer';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  constructor(private mailerService: MailerService) {}

  async sendMail(to: string, subject: string, context: object, emailTemplate: string, attachments?: any) {
    try {
      this.logger.log(
        `Sending email to ${to}`,
      );
      const html = process.cwd() + '/email-templates/' + emailTemplate
      await this.mailerService.sendMail({
        to: to,
        from: process.env.SES_FROM_MAIL,
        subject: subject,
        template: html,
        context: context,
        attachments: attachments
      });
      this.logger.log(`Email sent successfully to ${to}`);
    } catch (error) {
      this.logger.error(
        `Failed to send email to ${to}`,
        error
      );
      // throw new BadRequestException(error.message)
    }
  }
}
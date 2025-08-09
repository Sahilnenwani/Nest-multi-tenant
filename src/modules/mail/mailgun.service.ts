import { Injectable } from "@nestjs/common";
import * as FormData from "form-data";
import Mailgun from "mailgun.js";

@Injectable()
export class MailgunService {
  private mg;

  constructor() {
    const mailgun = new Mailgun(FormData);
    this.mg = mailgun.client({
      username: "api",
      key: process.env.MAILGUN_API_KEY, // keep this secret
    });
  }

  async sendEmail(to: string, subject: string, html: string) {
    const domain = "";

    return this.mg.messages.create(domain, {
      from: ` <no-reply@${domain}>`,
      to: [to],
      subject,
      html,
    });
  }
}

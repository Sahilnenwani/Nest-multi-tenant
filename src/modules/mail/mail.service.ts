import { Injectable } from "@nestjs/common";
import { MailgunService } from "./mailgun.service";

@Injectable()
export class MailService {
  constructor(private readonly mailGunSrv: MailgunService) {}

  async sendRegisterOTP(to: string, otp: string) {
    const subject = "Verify your OTP";
    const body = `<h1>Hello</h1><p>Your OTP is <b>${otp}</b></p>`;
    await this.mailGunSrv.sendEmail(to, subject, body);
  }

  async sendResetUserOTP(to: string, otp: string) {
    const subject = "Your Reset Password OTP";
    const body = `<h1>Hello</h1><p>Your reset password OTP is <b>${otp}</b></p>`;
    await this.mailGunSrv.sendEmail(to, subject, body);
  }
}

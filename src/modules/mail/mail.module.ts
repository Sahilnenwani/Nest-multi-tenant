import { Module } from "@nestjs/common";
import { MailService } from "./mail.service";
import { MailgunService } from "./mailgun.service";

@Module({
  providers: [MailService, MailgunService],
  exports: [MailService, MailgunService],
})
export class MailModule {}

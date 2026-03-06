/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { EmailService } from './email.service';
import { JwtAuthGuard } from 'src/infrastructure/jwt/jwt-auth.gaurd';

@Controller('email')
@UseGuards(JwtAuthGuard)
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post('assign')
  sendAssignEmail(@Body() body) {
    return this.emailService.sendTaskAssignedEmail(
      body.email,
      body.name,
      body.taskTitle,
    );
  }

  @Post('qc')
  sendQCEmail(@Body() body) {
    return this.emailService.sendTaskQCEmail(
      body.adminEmail,
      body.userName,
      body.taskTitle,
    );
  }

  @Post('completed')
  sendCompletedEmail(@Body() body) {
    return this.emailService.sendTaskCompletedEmail(
      body.adminEmail,
      body.userName,
      body.taskTitle,
    );
  }
}

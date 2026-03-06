import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  sendTaskAssignedEmail(
    userEmail: string,
    userName: string,
    taskTitle: string,
  ) {
    return this.transporter.sendMail({
      to: userEmail,
      subject: `New Task Assigned: ${taskTitle}`,
      html: `
        <h3>Hello ${userName},</h3>
        <p>You have been assigned a new task: <b>${taskTitle}</b>.</p>
        <p>Please login to the Kanban board and move it to "Doing" when you start working.</p>
      `,
    });
  }

  sendTaskQCEmail(adminEmail: string, userName: string, taskTitle: string) {
    return this.transporter.sendMail({
      to: adminEmail,
      subject: `Task Ready for Review: ${taskTitle}`,
      html: `
        <h3>Hello Admin,</h3>
        <p>${userName} has moved the task <b>${taskTitle}</b> to the QC column.</p>
        <p>Please review the work.</p>
      `,
    });
  }

  sendTaskCompletedEmail(
    adminEmail: string,
    userName: string,
    taskTitle: string,
  ) {
    return this.transporter.sendMail({
      to: adminEmail,
      subject: `Task Completed: ${taskTitle}`,
      html: `
        <h3>Hello Admin,</h3>
        <p>${userName} has successfully completed the task <b>${taskTitle}</b>.</p>
        <p>The task has been moved to the Done column.</p>
      `,
    });
  }
}

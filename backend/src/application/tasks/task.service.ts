/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Task } from 'src/domain/entities/task.entity';
import { User, UserRole } from 'src/domain/entities/user.entity';

import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskStatusDto, TaskStatus } from './dto/update-task-status.dto';

import { ActivityLogsService } from '../activity-log/activity-log.service';
import { NotificationsService } from '../notification/notification.service';
import { EmailService } from '../email/email.service';
import { TasksGateway } from './task.gateway';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepo: Repository<Task>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    private readonly activityLogsService: ActivityLogsService,
    private readonly notificationsService: NotificationsService,
    private readonly emailService: EmailService,
    private readonly tasksGateway: TasksGateway,
  ) {}

  async createTask(dto: CreateTaskDto, adminId: number) {
    const admin = await this.userRepo.findOne({
      where: { id: adminId },
    });

    if (!admin) throw new NotFoundException('Admin not found');

    if (admin.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only admins can create tasks');
    }

    const assignedUser = await this.userRepo.findOne({
      where: { id: dto.assignedToId },
    });

    if (!assignedUser) throw new NotFoundException('User not found');

    if (assignedUser.role === UserRole.ADMIN) {
      throw new ForbiddenException('Cannot assign tasks to admin');
    }

    const task = this.taskRepo.create({
      title: dto.title,
      description: dto.description,
      assignedTo: assignedUser,
      createdBy: admin,
      status: TaskStatus.PENDING,
    });

    const savedTask = await this.taskRepo.save(task);

    await this.activityLogsService.createActivityLog(
      savedTask.id,
      admin.id,
      'task_created',
      TaskStatus.PENDING,
      TaskStatus.PENDING,
    );

    await this.notificationsService.createNotification({
      userId: assignedUser.id,
      taskId: savedTask.id,
      message: `You have been assigned a new task: "${savedTask.title}"`,
    });

    try {
      await this.emailService.sendTaskAssignedEmail(
        assignedUser.email,
        assignedUser.name,
        savedTask.title,
      );
    } catch (error) {
      console.error('Email failed:', error.message);
    }

    this.tasksGateway.taskCreated(savedTask);

    return savedTask;
  }

  async getAllTasks() {
    return this.taskRepo.find({
      relations: ['assignedTo', 'createdBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async updateTaskStatus(
    taskId: number,
    dto: UpdateTaskStatusDto,
    userId: number,
  ) {
    const task = await this.taskRepo.findOne({
      where: { id: taskId },
      relations: ['assignedTo', 'createdBy'],
    });

    if (!task) throw new NotFoundException('Task not found');

    if (task.assignedTo.id !== userId) {
      throw new ForbiddenException('You can only move your assigned tasks');
    }

    const oldStatus: TaskStatus = task.status;

    if (oldStatus === dto.status) {
      return task;
    }

    task.status = dto.status;

    const updatedTask = await this.taskRepo.save(task);

    await this.activityLogsService.createActivityLog(
      task.id,
      userId,
      'status_changed',
      oldStatus,
      dto.status,
    );

    const admin = await this.userRepo.findOne({
      where: { role: UserRole.ADMIN },
    });

    if (admin) {
      await this.notificationsService.createNotification({
        userId: admin.id,
        taskId: task.id,
        message: `${task.assignedTo.name} updated "${task.title}" to ${dto.status}`,
      });

      if (dto.status === TaskStatus.IN_REVIEW) {
        try {
          await this.emailService.sendTaskQCEmail(
            admin.email,
            task.assignedTo.name,
            task.title,
          );
        } catch (error) {
          console.error('Email QC failed:', error.message);
        }
      }

      if (dto.status === TaskStatus.COMPLETED) {
        try {
          await this.emailService.sendTaskCompletedEmail(
            admin.email,
            task.assignedTo.name,
            task.title,
          );
        } catch (error) {
          console.error('Email completion failed:', error.message);
        }
      }
    }

    this.tasksGateway.taskUpdated(updatedTask);

    return updatedTask;
  }

  async getUserTasks(userId: number) {
    return this.taskRepo.find({
      where: {
        assignedTo: { id: userId },
      },
      relations: ['assignedTo', 'createdBy'],
      order: { createdAt: 'DESC' },
    });
  }
}

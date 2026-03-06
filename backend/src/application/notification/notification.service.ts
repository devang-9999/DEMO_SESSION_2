import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Notification } from 'src/domain/entities/notification.entity';
import { Task } from 'src/domain/entities/task.entity';
import { Repository } from 'typeorm';
import { CreateNotificationDto } from './dto/create-notificaton.dto';
import { User } from 'src/domain/entities/user.entity';
import { TasksGateway } from '../tasks/task.gateway';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepo: Repository<Notification>,

    @InjectRepository(User)
    private userRepo: Repository<User>,

    @InjectRepository(Task)
    private taskRepo: Repository<Task>,

    private tasksGateway: TasksGateway,
  ) {}

  async createNotification(dto: CreateNotificationDto) {
    const user = await this.userRepo.findOne({
      where: { id: dto.userId },
    });

    const task = await this.taskRepo.findOne({
      where: { id: dto.taskId },
    });

    if (!user) throw new NotFoundException('User not found');
    if (!task) throw new NotFoundException('Task not found');

    const notification = this.notificationRepo.create({
      user: { id: dto.userId },
      task: { id: dto.taskId },
      message: dto.message,
    });

    const saved = await this.notificationRepo.save(notification);

    this.tasksGateway.server.emit('notification', saved);

    return saved;
  }

  async getUserNotifications(userId: number) {
    return this.notificationRepo.find({
      where: { user: { id: userId } },
      relations: ['task'],
      order: { createdAt: 'DESC' },
    });
  }

  async markAsRead(notificationId: number) {
    const notification = await this.notificationRepo.findOne({
      where: { id: notificationId },
    });

    if (!notification) throw new NotFoundException('Notification not found');

    notification.isRead = true;

    return this.notificationRepo.save(notification);
  }
}

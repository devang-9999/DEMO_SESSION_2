import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ActivityLog } from 'src/domain/entities/activity-log.entity';
import { Task } from 'src/domain/entities/task.entity';
import { User } from 'src/domain/entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ActivityLogsService {
  constructor(
    @InjectRepository(ActivityLog)
    private activityRepo: Repository<ActivityLog>,

    @InjectRepository(Task)
    private taskRepo: Repository<Task>,

    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async createActivityLog(
    taskId: number,
    userId: number,
    action: string,
    fromStatus: string,
    toStatus: string,
  ) {
    const task = await this.taskRepo.findOne({
      where: { id: taskId },
    });

    const user = await this.userRepo.findOne({
      where: { id: userId },
    });

    if (!task) throw new NotFoundException('Task not found');
    if (!user) throw new NotFoundException('User not found');

    const activity = this.activityRepo.create({
      task,
      user,
      action,
      fromStatus,
      toStatus,
    });

    return this.activityRepo.save(activity);
  }

  async getTaskActivityLogs(taskId: number) {
    return this.activityRepo.find({
      where: { task: { id: taskId } },
      relations: ['task', 'user'],
      order: { createdAt: 'DESC' },
    });
  }

  async getUserActivityLogs(userId: number) {
    return this.activityRepo.find({
      where: { user: { id: userId } },
      relations: ['task', 'user'],
      order: { createdAt: 'DESC' },
    });
  }
}

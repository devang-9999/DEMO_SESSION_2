import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { Task } from './task.entity';
import { User } from './user.entity';

@Entity()
export class ActivityLog {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Task, (task) => task.activityLogs)
  task: Task;

  @ManyToOne(() => User)
  user: User;

  @Column()
  action: string;

  @Column()
  fromStatus: string;

  @Column()
  toStatus: string;

  @CreateDateColumn()
  createdAt: Date;
}

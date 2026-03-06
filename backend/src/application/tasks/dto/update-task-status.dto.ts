import { IsEnum } from 'class-validator';

export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in-progress',
  BLOCKED = 'blocked',
  IN_REVIEW = 'in-review',
  BEING_TESTED = 'being-tested',
  COMPLETED = 'completed',
}

export class UpdateTaskStatusDto {
  @IsEnum(TaskStatus)
  status: TaskStatus;
}

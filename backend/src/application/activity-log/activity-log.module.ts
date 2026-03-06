import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ActivityLog } from 'src/domain/entities/activity-log.entity';
import { Task } from 'src/domain/entities/task.entity';
import { ActivityLogsController } from './activity-log.controller';
import { ActivityLogsService } from './activity-log.service';
import { User } from 'src/domain/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ActivityLog, Task, User])],
  controllers: [ActivityLogsController],
  providers: [ActivityLogsService],
  exports: [ActivityLogsService],
})
export class ActivityLogsModule {}

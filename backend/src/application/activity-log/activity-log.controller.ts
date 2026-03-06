import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ActivityLogsService } from './activity-log.service';
import { JwtAuthGuard } from 'src/infrastructure/jwt/jwt-auth.gaurd';

@Controller('activity-logs')
@UseGuards(JwtAuthGuard)
export class ActivityLogsController {
  constructor(private readonly activityLogsService: ActivityLogsService) {}

  @Get('task/:taskId')
  async getTaskActivityLogs(@Param('taskId', ParseIntPipe) taskId: number) {
    return await this.activityLogsService.getTaskActivityLogs(taskId);
  }

  @Get('user/:userId')
  async getUserActivityLogs(@Param('userId', ParseIntPipe) userId: number) {
    return await this.activityLogsService.getUserActivityLogs(userId);
  }
}

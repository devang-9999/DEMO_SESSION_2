/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Req,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';

import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { TasksService } from './task.service';
import { JwtAuthGuard } from 'src/infrastructure/jwt/jwt-auth.gaurd';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  createTask(@Body() dto: CreateTaskDto, @Req() req) {
    const adminId = req.user.id;
    return this.tasksService.createTask(dto, adminId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  getAllTasks() {
    return this.tasksService.getAllTasks();
  }

  // @UseGuards(JwtAuthGuard)
  // @Patch(':id/status/:userId')
  // updateTaskStatus(
  //   @Param('id', ParseIntPipe) id: number,
  //   @Body() dto: UpdateTaskStatusDto,
  //   // @Req() req,
  //   @Param('id', ParseIntPipe) userId: number,
  // ) {
  //   // const userId = req.user.id;
  //   return this.tasksService.updateTaskStatus(id, dto, userId);
  // }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/status')
  updateTaskStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTaskStatusDto,
    @Req() req,
  ) {
    const userId = req.user.userId;
    return this.tasksService.updateTaskStatus(id, dto, userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-tasks')
  getMyTasks(@Req() req) {
    const userId = req.user.userId;
    return this.tasksService.getUserTasks(userId);
  }
}

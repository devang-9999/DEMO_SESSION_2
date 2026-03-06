import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateNotificationDto {
  @IsNumber()
  userId: number;

  @IsNumber()
  taskId: number;

  @IsString()
  @IsNotEmpty()
  message: string;
}

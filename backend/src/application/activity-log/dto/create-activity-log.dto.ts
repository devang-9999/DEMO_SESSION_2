import { IsNumber, IsString } from 'class-validator';

export class CreateActivityLogDto {
  @IsNumber()
  taskId: number;

  @IsNumber()
  userId: number;

  @IsString()
  action: string;

  @IsString()
  fromStatus: string;

  @IsString()
  toStatus: string;
}

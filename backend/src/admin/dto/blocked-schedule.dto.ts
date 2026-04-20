import { IsString, IsDateString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateBlockedScheduleDto {
  @IsString()
  @IsOptional()
  courtId?: string; // null = todas las pistas

  @IsDateString()
  @IsNotEmpty()
  startTime: string;

  @IsDateString()
  @IsNotEmpty()
  endTime: string;

  @IsString()
  @IsOptional()
  reason?: string;
}

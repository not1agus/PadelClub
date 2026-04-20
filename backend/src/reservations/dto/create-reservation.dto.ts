import { IsString, IsDateString, IsBoolean, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateReservationDto {
  @IsString()
  @IsNotEmpty()
  courtId: string;

  @IsDateString()
  @IsNotEmpty()
  startTime: string;

  @IsBoolean()
  @IsOptional()
  isForRanking?: boolean;

  @IsString()
  @IsOptional()
  notes?: string;
}

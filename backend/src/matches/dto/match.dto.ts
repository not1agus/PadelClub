import { IsString, IsNotEmpty, IsArray, IsInt, ArrayMinSize, ArrayMaxSize, Min, Max } from 'class-validator';

export class CreateMatchDto {
  @IsString()
  @IsNotEmpty()
  reservationId: string;

  @IsString()
  @IsNotEmpty()
  categoryId: string;

  @IsArray()
  @ArrayMinSize(4)
  @ArrayMaxSize(4)
  @IsString({ each: true })
  playerIds: string[]; // IDs de los 4 jugadores

  @IsArray()
  @ArrayMinSize(4)
  @ArrayMaxSize(4)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(2, { each: true })
  teams: number[]; // [1, 1, 2, 2] = Primeros 2 jugadores equipo 1, últimos 2 equipo 2
}

export class UpdateMatchScoreDto {
  @IsInt()
  @Min(0)
  team1Score: number;

  @IsInt()
  @Min(0)
  team2Score: number;
}

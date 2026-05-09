import { IsString, IsNumber, IsArray, IsEnum, IsOptional } from 'class-validator';

export enum StrokeType {
  LINE = 'line',
  ERASE = 'erase',
}

export class StrokeDto {
  @IsString()
  id: string;

  @IsArray()
  @IsNumber({}, { each: true })
  points: number[];

  @IsEnum(StrokeType)
  type: StrokeType;

  @IsString()
  stepId: string;

  @IsString()
  userId: string;

  @IsString()
  lessonId: string;

  @IsNumber()
  timestamp: number;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsNumber()
  strokeWidth?: number;
}



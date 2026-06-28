import { IsDateString, IsNumber, IsOptional } from 'class-validator';

export class CreateDataPointDto {
  @IsNumber()
  value: number;

  @IsDateString()
  @IsOptional()
  timestamp?: string;
}

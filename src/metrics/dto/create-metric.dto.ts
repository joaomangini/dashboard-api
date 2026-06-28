import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateMetricDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  unit?: string;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  description?: string;
}

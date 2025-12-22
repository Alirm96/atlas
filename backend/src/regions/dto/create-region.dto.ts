import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateRegionDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}

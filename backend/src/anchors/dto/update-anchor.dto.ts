import { IsOptional, IsString, IsUUID, IsObject, MaxLength } from 'class-validator';

export class UpdateAnchorDto {
  @IsOptional()
  @IsString()
  @MaxLength(10)
  code?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @IsOptional()
  @IsUUID()
  regionId?: string;

  @IsOptional()
  @IsString()
  baseNarrative?: string;

  @IsOptional()
  @IsObject()
  loreConstants?: Record<string, any>;

  @IsOptional()
  @IsObject()
  geographyConstants?: Record<string, any>;

  @IsOptional()
  @IsObject()
  materialConstants?: Record<string, any>;

  @IsOptional()
  @IsObject()
  moodAtmosphere?: Record<string, any>;
}

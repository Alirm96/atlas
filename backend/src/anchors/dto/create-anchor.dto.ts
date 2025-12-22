import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  IsObject,
  MaxLength,
} from 'class-validator';

export class CreateAnchorDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(10)
  code: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  name: string;

  @IsNotEmpty()
  @IsUUID()
  regionId: string;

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

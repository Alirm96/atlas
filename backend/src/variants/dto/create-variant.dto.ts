import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  IsInt,
  IsBoolean,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateVariantDto {
  @IsNotEmpty()
  @IsUUID()
  anchorId: string;

  @IsNotEmpty()
  @IsInt()
  @Min(1)
  variantNumber: number;

  @IsNotEmpty()
  @IsString()
  @MaxLength(10)
  compositionCode: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(10)
  lightCode: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(10)
  paletteCode: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(10)
  styleCode: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  finalImageUrl?: string;

  @IsOptional()
  @IsBoolean()
  inPortfolio?: boolean;
}

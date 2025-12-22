import { IsOptional, IsString, IsUUID, IsInt, IsBoolean, MaxLength, Min } from 'class-validator';

export class UpdateVariantDto {
  @IsOptional()
  @IsUUID()
  anchorId?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  variantNumber?: number;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  compositionCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  lightCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  paletteCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  styleCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  finalImageUrl?: string;

  @IsOptional()
  @IsBoolean()
  inPortfolio?: boolean;
}

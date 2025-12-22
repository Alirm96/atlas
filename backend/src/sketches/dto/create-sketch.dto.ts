import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  IsBoolean,
  IsEnum,
  MaxLength,
} from 'class-validator';
import { SketchPhase } from '../entities/sketch.entity';

export class CreateSketchDto {
  @IsNotEmpty()
  @IsUUID()
  anchorId: string;

  @IsNotEmpty()
  @IsEnum(SketchPhase)
  phase: SketchPhase;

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

  @IsNotEmpty()
  @IsString()
  promptText: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  imageUrl: string;

  @IsOptional()
  @IsBoolean()
  selected?: boolean;

  @IsOptional()
  @IsString()
  notes?: string;
}

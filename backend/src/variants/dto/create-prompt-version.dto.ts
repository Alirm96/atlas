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

export class CreatePromptVersionDto {
  @IsNotEmpty()
  @IsUUID()
  variantId: string;

  @IsNotEmpty()
  @IsInt()
  @Min(1)
  versionNumber: number;

  @IsNotEmpty()
  @IsString()
  promptText: string;

  @IsOptional()
  @IsString()
  textAiInstruction?: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  imageUrl: string;

  @IsOptional()
  @IsBoolean()
  isKeeper?: boolean;

  @IsOptional()
  @IsString()
  notes?: string;
}

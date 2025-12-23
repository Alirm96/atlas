import { IsInt, Min, Max, IsOptional, IsObject } from 'class-validator';

/**
 * DTO for triggering sketch generation for a funnel round
 */
export class GenerateSketchesDto {
  @IsInt()
  @Min(1)
  @Max(4)
  round: 1 | 2 | 3 | 4;

  @IsOptional()
  @IsObject()
  selections?: any; // Round-specific selection shape
}

/**
 * DTO for batch selecting sketches as winners
 */
export class BatchSelectDto {
  sketchIds: string[];
}

/**
 * Response for generation job
 */
export class GenerationJobDto {
  jobId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  progress: number; // 0-100
  totalSketches: number;
  completedSketches: number;
  errorMessage?: string;
}

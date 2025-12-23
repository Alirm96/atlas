import { CreateSketchDto } from '../sketches/dto/create-sketch.dto';

/**
 * Test matrix entry representing one sketch to generate
 */
export interface TestMatrixEntry {
  compositionCode: string;
  lightCode: string;
  paletteCode: string;
  styleCode: string;
}

/**
 * AI Service interface for sketch generation
 * Allows swapping between mock and real AI implementations
 */
export interface IAIService {
  /**
   * Generate sketches based on a test matrix
   * @param anchorId - The anchor to generate sketches for
   * @param narrative - Base narrative text for the anchor
   * @param matrix - Array of axis code combinations to generate
   * @param phase - Sketch phase (ROUGH_SKETCHES or funnel round)
   * @returns Array of CreateSketchDto ready to be saved
   */
  generateSketches(
    anchorId: string,
    narrative: string,
    matrix: TestMatrixEntry[],
    phase: string,
  ): Promise<CreateSketchDto[]>;
}

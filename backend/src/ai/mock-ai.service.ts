import { Injectable } from '@nestjs/common';
import { IAIService, TestMatrixEntry } from './ai.service.interface';
import { CreateSketchDto } from '../sketches/dto/create-sketch.dto';
import { SketchPhase } from '../sketches/entities/sketch.entity';

/**
 * Mock AI Service for development and testing
 * Returns placeholder sketches without calling real AI APIs
 */
@Injectable()
export class MockAIService implements IAIService {
  /**
   * Generate mock sketches for a test matrix
   * Creates placeholder sketches with predictable axis codes and images
   */
  async generateSketches(
    anchorId: string,
    narrative: string,
    matrix: TestMatrixEntry[],
    phase: string,
  ): Promise<CreateSketchDto[]> {
    // Simulate AI generation delay (100-500ms)
    await this.simulateDelay(100, 500);

    return matrix.map((entry, index) => {
      // Generate descriptive prompt text
      const promptText = this.generateMockPrompt(narrative, entry, phase);

      // Generate placeholder image URL (colored rectangle with axis codes)
      const imageUrl = this.generatePlaceholderImage(entry);

      return {
        anchorId,
        phase: phase as SketchPhase,
        compositionCode: entry.compositionCode,
        lightCode: entry.lightCode,
        paletteCode: entry.paletteCode,
        styleCode: entry.styleCode,
        promptText,
        imageUrl,
        selected: false,
        notes: undefined,
      };
    });
  }

  /**
   * Generate a mock prompt that combines narrative with axis codes
   */
  private generateMockPrompt(
    narrative: string,
    entry: TestMatrixEntry,
    phase: string,
  ): string {
    const narrativeSummary =
      narrative.length > 100 ? narrative.substring(0, 100) + '...' : narrative;

    const phaseModifier = this.getPhaseModifier(phase);

    return `${narrativeSummary} | ${entry.compositionCode} ${entry.lightCode} ${entry.paletteCode} ${entry.styleCode} | ${phaseModifier} [MOCK]`;
  }

  /**
   * Get phase-specific prompt modifier
   */
  private getPhaseModifier(phase: string): string {
    switch (phase) {
      case SketchPhase.ROUGH:
        return 'quick sketch, black and white, thumbnail';
      case SketchPhase.FUNNEL_ROUND_1:
      case SketchPhase.FUNNEL_ROUND_2:
      case SketchPhase.FUNNEL_ROUND_3:
      case SketchPhase.FUNNEL_ROUND_4:
        return 'sketch quality, exploration, testing';
      default:
        return 'exploration sketch';
    }
  }

  /**
   * Generate a placeholder image URL
   * Uses placeholder.com with axis codes as text
   */
  private generatePlaceholderImage(entry: TestMatrixEntry): string {
    const text = `${entry.compositionCode}+${entry.lightCode}+${entry.paletteCode}+${entry.styleCode}`;
    const color = this.getColorFromAxisCodes(entry);

    // Using placeholder.com: 800x600 image with text and color
    return `https://via.placeholder.com/800x600/${color}/FFFFFF?text=${encodeURIComponent(text)}`;
  }

  /**
   * Generate a color based on axis codes for visual differentiation
   */
  private getColorFromAxisCodes(entry: TestMatrixEntry): string {
    const colors = {
      // Composition colors (blue family)
      C1: '3B82F6',
      C2: '60A5FA',
      C3: '2563EB',
      C4: '1D4ED8',
      C5: '93C5FD',
      C6: '1E40AF',
      C7: '6366F1',
      C8: '4F46E5',
      // Light colors (yellow family)
      L1: 'FDE047',
      L2: 'FACC15',
      L3: 'EAB308',
      L4: 'CA8A04',
      L5: 'FEF08A',
      L6: 'A16207',
      L7: 'F59E0B',
      L8: 'D97706',
      // Palette colors (green family)
      P1: '22C55E',
      P2: '4ADE80',
      P3: '16A34A',
      P4: '15803D',
      P5: '86EFAC',
      P6: '14532D',
      P7: '10B981',
      P8: '059669',
      // Style colors (purple family)
      S1: 'A855F7',
      S2: 'C084FC',
      S3: '9333EA',
      S4: '7C3AED',
      S5: 'D8B4FE',
      S6: '6B21A8',
      S7: '8B5CF6',
      S8: '7C3AED',
      S9: 'A78BFA',
      S10: '6D28D9',
    };

    // Use composition code as primary color
    return colors[entry.compositionCode as keyof typeof colors] || '6B7280';
  }

  /**
   * Simulate AI generation delay
   */
  private async simulateDelay(minMs: number, maxMs: number): Promise<void> {
    const delay = Math.random() * (maxMs - minMs) + minMs;
    return new Promise((resolve) => setTimeout(resolve, delay));
  }
}

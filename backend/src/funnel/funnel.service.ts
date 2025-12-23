import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Anchor, AnchorStatus } from '../anchors/entities/anchor.entity';
import { Sketch, SketchPhase } from '../sketches/entities/sketch.entity';
import { SketchesService } from '../sketches/sketches.service';
import { MockAIService } from '../ai/mock-ai.service';
import { TestMatrixEntry } from '../ai/ai.service.interface';
import {
  FunnelStateDto,
  FunnelProgressDto,
  GroupedSketchesDto,
  SketchGroupDto,
} from './dto/funnel-state.dto';

/**
 * Service for managing the progressive funnel workflow
 */
@Injectable()
export class FunnelService {
  constructor(
    @InjectRepository(Anchor)
    private anchorsRepository: Repository<Anchor>,
    @InjectRepository(Sketch)
    private sketchesRepository: Repository<Sketch>,
    private sketchesService: SketchesService,
    private mockAIService: MockAIService,
  ) {}

  /**
   * Get current funnel state for an anchor
   */
  async getFunnelState(anchorId: string): Promise<FunnelStateDto> {
    const anchor = await this.anchorsRepository.findOne({
      where: { id: anchorId },
      relations: ['sketches'],
    });

    if (!anchor) {
      throw new NotFoundException(`Anchor with ID ${anchorId} not found`);
    }

    const currentRound = this.getCurrentRound(anchor.status);
    const progressMetrics = await this.calculateProgress(anchorId, anchor.status);

    // Extract selections from sketches
    const round1Selections = await this.getRound1Selections(anchorId);
    const round2Selections = await this.getRound2Selections(anchorId);
    const round3Selections = await this.getRound3Selections(anchorId);
    const round4Selections = await this.getRound4Selections(anchorId);

    return {
      anchorId,
      currentRound,
      round1Selections,
      round2Selections,
      round3Selections,
      round4Selections,
      progressMetrics,
    };
  }

  /**
   * Get current round number from anchor status
   */
  private getCurrentRound(status: AnchorStatus): 1 | 2 | 3 | 4 {
    switch (status) {
      case AnchorStatus.FUNNEL_ROUND_1:
        return 1;
      case AnchorStatus.FUNNEL_ROUND_2:
        return 2;
      case AnchorStatus.FUNNEL_ROUND_3:
        return 3;
      case AnchorStatus.FUNNEL_ROUND_4:
        return 4;
      default:
        return 1;
    }
  }

  /**
   * Calculate test matrix for Round 1: Test all 8 compositions with fixed L1/P1/S1
   */
  calculateRound1Matrix(): TestMatrixEntry[] {
    const compositions = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'];
    return compositions.map((c) => ({
      compositionCode: c,
      lightCode: 'L1',
      paletteCode: 'P1',
      styleCode: 'S1',
    }));
  }

  /**
   * Calculate test matrix for Round 2: Test all 8 lights for each selected composition
   */
  calculateRound2Matrix(selectedCompositions: string[]): TestMatrixEntry[] {
    const lights = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
    const matrix: TestMatrixEntry[] = [];

    for (const comp of selectedCompositions) {
      for (const light of lights) {
        matrix.push({
          compositionCode: comp,
          lightCode: light,
          paletteCode: 'P1',
          styleCode: 'S1',
        });
      }
    }

    return matrix;
  }

  /**
   * Calculate test matrix for Round 3: Test all 8 palettes for each (C#, L#) pair
   */
  calculateRound3Matrix(selectedPairs: Record<string, string[]>): TestMatrixEntry[] {
    const palettes = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8'];
    const matrix: TestMatrixEntry[] = [];

    for (const [comp, lights] of Object.entries(selectedPairs)) {
      for (const light of lights) {
        for (const palette of palettes) {
          matrix.push({
            compositionCode: comp,
            lightCode: light,
            paletteCode: palette,
            styleCode: 'S1',
          });
        }
      }
    }

    return matrix;
  }

  /**
   * Calculate test matrix for Round 4: Test all 10 styles for each (C#, L#, P#) triple
   */
  calculateRound4Matrix(selectedTriples: Record<string, string[]>): TestMatrixEntry[] {
    const styles = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10'];
    const matrix: TestMatrixEntry[] = [];

    for (const [clKey, palettes] of Object.entries(selectedTriples)) {
      const [comp, light] = clKey.split('_');
      for (const palette of palettes) {
        for (const style of styles) {
          matrix.push({
            compositionCode: comp,
            lightCode: light,
            paletteCode: palette,
            styleCode: style,
          });
        }
      }
    }

    return matrix;
  }

  /**
   * Generate sketches for a funnel round
   */
  async generateRoundSketches(
    anchorId: string,
    round: 1 | 2 | 3 | 4,
    selections: any,
  ): Promise<Sketch[]> {
    const anchor = await this.anchorsRepository.findOne({ where: { id: anchorId } });
    if (!anchor) {
      throw new NotFoundException(`Anchor with ID ${anchorId} not found`);
    }

    // Calculate test matrix based on round and selections
    let matrix: TestMatrixEntry[];
    let phase: SketchPhase;

    switch (round) {
      case 1:
        matrix = this.calculateRound1Matrix();
        phase = SketchPhase.FUNNEL_ROUND_1;
        break;
      case 2:
        matrix = this.calculateRound2Matrix(selections);
        phase = SketchPhase.FUNNEL_ROUND_2;
        break;
      case 3:
        matrix = this.calculateRound3Matrix(selections);
        phase = SketchPhase.FUNNEL_ROUND_3;
        break;
      case 4:
        matrix = this.calculateRound4Matrix(selections);
        phase = SketchPhase.FUNNEL_ROUND_4;
        break;
      default:
        throw new BadRequestException(`Invalid round: ${round}`);
    }

    // Generate sketches via MockAI
    const sketchDtos = await this.mockAIService.generateSketches(
      anchorId,
      anchor.baseNarrative || 'Test narrative',
      matrix,
      phase,
    );

    // Save sketches to database
    const sketches: Sketch[] = [];
    for (const dto of sketchDtos) {
      const sketch = await this.sketchesService.create(dto);
      sketches.push(sketch);
    }

    return sketches;
  }

  /**
   * Get sketches grouped by axis code for a round
   */
  async getRoundSketchesGrouped(
    anchorId: string,
    round: 1 | 2 | 3 | 4,
    groupBy: 'composition' | 'light' | 'palette' | 'style',
  ): Promise<GroupedSketchesDto> {
    const phase = this.getPhaseForRound(round);

    const sketches = await this.sketchesRepository.find({
      where: {
        anchor: { id: anchorId },
        phase,
      },
      order: { createdAt: 'ASC' },
    });

    const groups = this.groupSketchesByAxis(sketches, groupBy);

    return {
      groupBy,
      groups,
    };
  }

  /**
   * Group sketches by axis code
   */
  private groupSketchesByAxis(
    sketches: Sketch[],
    groupBy: 'composition' | 'light' | 'palette' | 'style',
  ): SketchGroupDto[] {
    const fieldMap = {
      composition: 'compositionCode',
      light: 'lightCode',
      palette: 'paletteCode',
      style: 'styleCode',
    };

    const field = fieldMap[groupBy];
    const groupsMap = new Map<string, Sketch[]>();

    for (const sketch of sketches) {
      const code = sketch[field as keyof Sketch] as string;
      if (!groupsMap.has(code)) {
        groupsMap.set(code, []);
      }
      groupsMap.get(code)!.push(sketch);
    }

    const groups: SketchGroupDto[] = [];
    for (const [code, groupSketches] of groupsMap.entries()) {
      groups.push({
        code,
        label: this.getAxisLabel(code),
        sketches: groupSketches,
        selectedCount: groupSketches.filter((s) => s.selected).length,
        totalCount: groupSketches.length,
      });
    }

    return groups.sort((a, b) => a.code.localeCompare(b.code));
  }

  /**
   * Get human-readable label for axis code
   */
  private getAxisLabel(code: string): string {
    const labels: Record<string, string> = {
      C1: 'Aerial View',
      C2: 'Eye Level',
      C3: 'Ground Level',
      C4: 'Detail Focus',
      C5: 'Wide Panorama',
      C6: 'Isometric',
      C7: 'Dramatic Angle',
      C8: 'Intimate Close',
      L1: 'Dawn',
      L2: 'Morning',
      L3: 'Noon',
      L4: 'Afternoon',
      L5: 'Golden Hour',
      L6: 'Dusk',
      L7: 'Night',
      L8: 'Overcast',
      P1: 'Cool Tones',
      P2: 'Warm Tones',
      P3: 'Monochrome',
      P4: 'Earth Tones',
      P5: 'Vibrant',
      P6: 'Muted',
      P7: 'Pastel',
      P8: 'Saturated',
      S1: 'Sketch',
      S2: 'Watercolor',
      S3: 'Oil Paint',
      S4: 'Digital',
      S5: 'Ink',
      S6: 'Pencil',
      S7: 'Mixed Media',
      S8: 'Photorealistic',
      S9: 'Impressionist',
      S10: 'Abstract',
    };
    return labels[code] || code;
  }

  /**
   * Get phase enum for round number
   */
  private getPhaseForRound(round: 1 | 2 | 3 | 4): SketchPhase {
    const map = {
      1: SketchPhase.FUNNEL_ROUND_1,
      2: SketchPhase.FUNNEL_ROUND_2,
      3: SketchPhase.FUNNEL_ROUND_3,
      4: SketchPhase.FUNNEL_ROUND_4,
    };
    return map[round];
  }

  /**
   * Calculate progress metrics
   */
  private async calculateProgress(
    anchorId: string,
    status: AnchorStatus,
  ): Promise<FunnelProgressDto> {
    const round1Selections = await this.getRound1Selections(anchorId);
    const round2Selections = await this.getRound2Selections(anchorId);
    const round3Selections = await this.getRound3Selections(anchorId);
    const round4Selections = await this.getRound4Selections(anchorId);

    const totalSketches = await this.sketchesRepository.count({
      where: { anchor: { id: anchorId } },
    });

    return {
      currentRound: this.getCurrentRound(status),
      round1Complete: round1Selections.length >= 2,
      round2Complete: Object.keys(round2Selections).length >= 2,
      round3Complete: Object.keys(round3Selections).length >= 2,
      round4Complete: round4Selections.length >= 5,
      totalSketchesGenerated: totalSketches,
      finalVariantsSelected: round4Selections.length,
    };
  }

  /**
   * Get Round 1 selections (composition codes)
   */
  private async getRound1Selections(anchorId: string): Promise<string[]> {
    const selected = await this.sketchesRepository.find({
      where: {
        anchor: { id: anchorId },
        phase: SketchPhase.FUNNEL_ROUND_1,
        selected: true,
      },
    });
    return [...new Set(selected.map((s) => s.compositionCode))];
  }

  /**
   * Get Round 2 selections (composition → lights)
   */
  private async getRound2Selections(anchorId: string): Promise<Record<string, string[]>> {
    const selected = await this.sketchesRepository.find({
      where: {
        anchor: { id: anchorId },
        phase: SketchPhase.FUNNEL_ROUND_2,
        selected: true,
      },
    });

    const selections: Record<string, string[]> = {};
    for (const sketch of selected) {
      if (!selections[sketch.compositionCode]) {
        selections[sketch.compositionCode] = [];
      }
      if (!selections[sketch.compositionCode].includes(sketch.lightCode)) {
        selections[sketch.compositionCode].push(sketch.lightCode);
      }
    }

    return selections;
  }

  /**
   * Get Round 3 selections ("C#_L#" → palettes)
   */
  private async getRound3Selections(anchorId: string): Promise<Record<string, string[]>> {
    const selected = await this.sketchesRepository.find({
      where: {
        anchor: { id: anchorId },
        phase: SketchPhase.FUNNEL_ROUND_3,
        selected: true,
      },
    });

    const selections: Record<string, string[]> = {};
    for (const sketch of selected) {
      const key = `${sketch.compositionCode}_${sketch.lightCode}`;
      if (!selections[key]) {
        selections[key] = [];
      }
      if (!selections[key].includes(sketch.paletteCode)) {
        selections[key].push(sketch.paletteCode);
      }
    }

    return selections;
  }

  /**
   * Get Round 4 selections (final sketch IDs)
   */
  private async getRound4Selections(anchorId: string): Promise<string[]> {
    const selected = await this.sketchesRepository.find({
      where: {
        anchor: { id: anchorId },
        phase: SketchPhase.FUNNEL_ROUND_4,
        selected: true,
      },
    });
    return selected.map((s) => s.id);
  }
}

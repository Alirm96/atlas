import { Controller, Get, Post, Param, Query, Body } from '@nestjs/common';
import { FunnelService } from './funnel.service';
import { SketchesService } from '../sketches/sketches.service';
import { AnchorsService } from '../anchors/anchors.service';
import {
  FunnelStateDto,
  GroupedSketchesDto,
} from './dto/funnel-state.dto';
import { GenerateSketchesDto, BatchSelectDto } from './dto/generate-sketches.dto';

@Controller('anchors/:anchorId/funnel')
export class FunnelController {
  constructor(
    private readonly funnelService: FunnelService,
    private readonly sketchesService: SketchesService,
    private readonly anchorsService: AnchorsService,
  ) {}

  /**
   * GET /anchors/:anchorId/funnel/state
   * Get current funnel state for an anchor
   */
  @Get('state')
  async getFunnelState(
    @Param('anchorId') anchorId: string,
  ): Promise<FunnelStateDto> {
    return this.funnelService.getFunnelState(anchorId);
  }

  /**
   * GET /anchors/:anchorId/funnel/round/:round/sketches
   * Get sketches for a specific round, grouped by axis
   */
  @Get('round/:round/sketches')
  async getRoundSketches(
    @Param('anchorId') anchorId: string,
    @Param('round') round: string,
    @Query('groupBy') groupBy: 'composition' | 'light' | 'palette' | 'style' = 'composition',
  ): Promise<GroupedSketchesDto> {
    const roundNum = parseInt(round, 10) as 1 | 2 | 3 | 4;
    return this.funnelService.getRoundSketchesGrouped(anchorId, roundNum, groupBy);
  }

  /**
   * POST /anchors/:anchorId/funnel/round/:round/select
   * Mark sketches as selected winners for a round
   */
  @Post('round/:round/select')
  async batchSelectWinners(
    @Param('anchorId') anchorId: string,
    @Param('round') round: string,
    @Body() body: BatchSelectDto,
  ) {
    return this.sketchesService.batchMarkSelected(body.sketchIds, true);
  }

  /**
   * POST /anchors/:anchorId/funnel/round/:round/advance
   * Advance to next round (validates selections first)
   */
  @Post('round/:round/advance')
  async advanceRound(
    @Param('anchorId') anchorId: string,
    @Param('round') round: string,
  ) {
    // Advance anchor state to next round
    return this.anchorsService.advanceState(anchorId);
  }

  /**
   * POST /anchors/:anchorId/funnel/generate
   * Trigger sketch generation for a round
   */
  @Post('generate')
  async generateSketches(
    @Param('anchorId') anchorId: string,
    @Body() body: GenerateSketchesDto,
  ) {
    return this.funnelService.generateRoundSketches(
      anchorId,
      body.round,
      body.selections,
    );
  }
}

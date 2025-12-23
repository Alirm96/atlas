import { Test, TestingModule } from '@nestjs/testing';
import { FunnelController } from './funnel.controller';
import { FunnelService } from './funnel.service';
import { SketchesService } from '../sketches/sketches.service';
import { AnchorsService } from '../anchors/anchors.service';
import { AnchorStatus } from '../anchors/entities/anchor.entity';

describe('FunnelController', () => {
  let controller: FunnelController;
  let funnelService: FunnelService;
  let sketchesService: SketchesService;
  let anchorsService: AnchorsService;

  const mockFunnelState = {
    anchorId: 'anchor-1',
    currentRound: 1 as const,
    round1Selections: [],
    round2Selections: {},
    round3Selections: {},
    round4Selections: [],
    progressMetrics: {
      currentRound: 1,
      round1Complete: false,
      round2Complete: false,
      round3Complete: false,
      round4Complete: false,
      totalSketchesGenerated: 0,
      finalVariantsSelected: 0,
    },
  };

  const mockGroupedSketches = {
    groupBy: 'composition' as const,
    groups: [
      {
        code: 'C1',
        label: 'Aerial View',
        sketches: [],
        selectedCount: 0,
        totalCount: 0,
      },
    ],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FunnelController],
      providers: [
        {
          provide: FunnelService,
          useValue: {
            getFunnelState: jest.fn(),
            getRoundSketchesGrouped: jest.fn(),
            generateRoundSketches: jest.fn(),
          },
        },
        {
          provide: SketchesService,
          useValue: {
            batchMarkSelected: jest.fn(),
          },
        },
        {
          provide: AnchorsService,
          useValue: {
            advanceState: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<FunnelController>(FunnelController);
    funnelService = module.get<FunnelService>(FunnelService);
    sketchesService = module.get<SketchesService>(SketchesService);
    anchorsService = module.get<AnchorsService>(AnchorsService);
  });

  describe('getFunnelState', () => {
    it('should return funnel state for an anchor', async () => {
      jest.spyOn(funnelService, 'getFunnelState').mockResolvedValue(mockFunnelState);

      const result = await controller.getFunnelState('anchor-1');

      expect(result).toEqual(mockFunnelState);
      expect(funnelService.getFunnelState).toHaveBeenCalledWith('anchor-1');
    });
  });

  describe('getRoundSketches', () => {
    it('should return grouped sketches for a round', async () => {
      jest.spyOn(funnelService, 'getRoundSketchesGrouped').mockResolvedValue(mockGroupedSketches);

      const result = await controller.getRoundSketches('anchor-1', '1', 'composition');

      expect(result).toEqual(mockGroupedSketches);
      expect(funnelService.getRoundSketchesGrouped).toHaveBeenCalledWith(
        'anchor-1',
        1,
        'composition',
      );
    });

    it('should default to composition grouping', async () => {
      jest.spyOn(funnelService, 'getRoundSketchesGrouped').mockResolvedValue(mockGroupedSketches);

      await controller.getRoundSketches('anchor-1', '2', undefined);

      expect(funnelService.getRoundSketchesGrouped).toHaveBeenCalledWith(
        'anchor-1',
        2,
        'composition',
      );
    });

    it('should support different groupBy options', async () => {
      jest.spyOn(funnelService, 'getRoundSketchesGrouped').mockResolvedValue({
        ...mockGroupedSketches,
        groupBy: 'light',
      });

      const result = await controller.getRoundSketches('anchor-1', '2', 'light');

      expect(result.groupBy).toBe('light');
      expect(funnelService.getRoundSketchesGrouped).toHaveBeenCalledWith('anchor-1', 2, 'light');
    });
  });

  describe('batchSelectWinners', () => {
    it('should mark sketches as selected', async () => {
      const mockSketches = [{ id: 'sketch-1' }, { id: 'sketch-2' }];
      jest.spyOn(sketchesService, 'batchMarkSelected').mockResolvedValue(mockSketches as any);

      const result = await controller.batchSelectWinners('anchor-1', '1', {
        sketchIds: ['sketch-1', 'sketch-2'],
      });

      expect(result).toEqual(mockSketches);
      expect(sketchesService.batchMarkSelected).toHaveBeenCalledWith(
        ['sketch-1', 'sketch-2'],
        true,
      );
    });

    it('should handle empty sketch array', async () => {
      jest.spyOn(sketchesService, 'batchMarkSelected').mockResolvedValue([]);

      const result = await controller.batchSelectWinners('anchor-1', '1', { sketchIds: [] });

      expect(result).toEqual([]);
      expect(sketchesService.batchMarkSelected).toHaveBeenCalledWith([], true);
    });
  });

  describe('advanceRound', () => {
    it('should advance anchor to next round', async () => {
      const updatedAnchor = {
        id: 'anchor-1',
        status: AnchorStatus.FUNNEL_ROUND_2,
      };
      jest.spyOn(anchorsService, 'advanceState').mockResolvedValue(updatedAnchor as any);

      const result = await controller.advanceRound('anchor-1', '1');

      expect(result).toEqual(updatedAnchor);
      expect(anchorsService.advanceState).toHaveBeenCalledWith('anchor-1');
    });
  });

  describe('generateSketches', () => {
    it('should generate sketches for Round 1', async () => {
      const mockSketches = [{ id: 'sketch-1' }, { id: 'sketch-2' }];
      jest.spyOn(funnelService, 'generateRoundSketches').mockResolvedValue(mockSketches as any);

      const result = await controller.generateSketches('anchor-1', {
        round: 1,
        selections: undefined,
      });

      expect(result).toEqual(mockSketches);
      expect(funnelService.generateRoundSketches).toHaveBeenCalledWith(
        'anchor-1',
        1,
        undefined,
      );
    });

    it('should generate sketches for Round 2 with selections', async () => {
      const mockSketches = [{ id: 'sketch-1' }];
      const selections = ['C1', 'C4'];
      jest.spyOn(funnelService, 'generateRoundSketches').mockResolvedValue(mockSketches as any);

      await controller.generateSketches('anchor-1', { round: 2, selections });

      expect(funnelService.generateRoundSketches).toHaveBeenCalledWith('anchor-1', 2, selections);
    });

    it('should generate sketches for Round 3 with pair selections', async () => {
      const mockSketches = [{ id: 'sketch-1' }];
      const selections = { C1: ['L1', 'L3'], C4: ['L2'] };
      jest.spyOn(funnelService, 'generateRoundSketches').mockResolvedValue(mockSketches as any);

      await controller.generateSketches('anchor-1', { round: 3, selections });

      expect(funnelService.generateRoundSketches).toHaveBeenCalledWith('anchor-1', 3, selections);
    });

    it('should generate sketches for Round 4 with triple selections', async () => {
      const mockSketches = [{ id: 'sketch-1' }];
      const selections = { 'C1_L1': ['P1', 'P3'], 'C4_L2': ['P2'] };
      jest.spyOn(funnelService, 'generateRoundSketches').mockResolvedValue(mockSketches as any);

      await controller.generateSketches('anchor-1', { round: 4, selections });

      expect(funnelService.generateRoundSketches).toHaveBeenCalledWith('anchor-1', 4, selections);
    });
  });
});

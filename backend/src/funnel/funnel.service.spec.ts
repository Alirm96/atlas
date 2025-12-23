import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FunnelService } from './funnel.service';
import { Anchor, AnchorStatus } from '../anchors/entities/anchor.entity';
import { Sketch, SketchPhase } from '../sketches/entities/sketch.entity';
import { SketchesService } from '../sketches/sketches.service';
import { MockAIService } from '../ai/mock-ai.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('FunnelService', () => {
  let service: FunnelService;
  let anchorsRepository: Repository<Anchor>;
  let sketchesRepository: Repository<Sketch>;
  let sketchesService: SketchesService;
  let mockAIService: MockAIService;

  const mockAnchor: Partial<Anchor> = {
    id: 'anchor-1',
    code: 'ANC001',
    name: 'Test Anchor',
    baseNarrative: 'A test narrative',
    status: AnchorStatus.FUNNEL_ROUND_1,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FunnelService,
        {
          provide: getRepositoryToken(Anchor),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Sketch),
          useValue: {
            find: jest.fn(),
            count: jest.fn(),
          },
        },
        {
          provide: SketchesService,
          useValue: {
            create: jest.fn(),
          },
        },
        {
          provide: MockAIService,
          useValue: {
            generateSketches: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<FunnelService>(FunnelService);
    anchorsRepository = module.get<Repository<Anchor>>(getRepositoryToken(Anchor));
    sketchesRepository = module.get<Repository<Sketch>>(getRepositoryToken(Sketch));
    sketchesService = module.get<SketchesService>(SketchesService);
    mockAIService = module.get<MockAIService>(MockAIService);
  });

  describe('calculateRound1Matrix', () => {
    it('should generate 8 compositions with fixed L1/P1/S1', () => {
      const matrix = service.calculateRound1Matrix();

      expect(matrix).toHaveLength(8);
      expect(matrix).toEqual([
        { compositionCode: 'C1', lightCode: 'L1', paletteCode: 'P1', styleCode: 'S1' },
        { compositionCode: 'C2', lightCode: 'L1', paletteCode: 'P1', styleCode: 'S1' },
        { compositionCode: 'C3', lightCode: 'L1', paletteCode: 'P1', styleCode: 'S1' },
        { compositionCode: 'C4', lightCode: 'L1', paletteCode: 'P1', styleCode: 'S1' },
        { compositionCode: 'C5', lightCode: 'L1', paletteCode: 'P1', styleCode: 'S1' },
        { compositionCode: 'C6', lightCode: 'L1', paletteCode: 'P1', styleCode: 'S1' },
        { compositionCode: 'C7', lightCode: 'L1', paletteCode: 'P1', styleCode: 'S1' },
        { compositionCode: 'C8', lightCode: 'L1', paletteCode: 'P1', styleCode: 'S1' },
      ]);
    });
  });

  describe('calculateRound2Matrix', () => {
    it('should generate 8 lights for each selected composition', () => {
      const selectedCompositions = ['C1', 'C4'];
      const matrix = service.calculateRound2Matrix(selectedCompositions);

      expect(matrix).toHaveLength(16); // 2 compositions × 8 lights
      expect(matrix.filter((m) => m.compositionCode === 'C1')).toHaveLength(8);
      expect(matrix.filter((m) => m.compositionCode === 'C4')).toHaveLength(8);
      expect(matrix.every((m) => m.paletteCode === 'P1' && m.styleCode === 'S1')).toBe(true);
    });

    it('should handle 3 selected compositions', () => {
      const selectedCompositions = ['C1', 'C4', 'C7'];
      const matrix = service.calculateRound2Matrix(selectedCompositions);

      expect(matrix).toHaveLength(24); // 3 compositions × 8 lights
    });
  });

  describe('calculateRound3Matrix', () => {
    it('should generate 8 palettes for each (C#, L#) pair', () => {
      const selectedPairs = {
        C1: ['L1', 'L3'],
        C4: ['L2'],
      };
      const matrix = service.calculateRound3Matrix(selectedPairs);

      expect(matrix).toHaveLength(24); // (2 + 1) pairs × 8 palettes
      expect(matrix.filter((m) => m.compositionCode === 'C1' && m.lightCode === 'L1')).toHaveLength(8);
      expect(matrix.filter((m) => m.compositionCode === 'C1' && m.lightCode === 'L3')).toHaveLength(8);
      expect(matrix.filter((m) => m.compositionCode === 'C4' && m.lightCode === 'L2')).toHaveLength(8);
      expect(matrix.every((m) => m.styleCode === 'S1')).toBe(true);
    });
  });

  describe('calculateRound4Matrix', () => {
    it('should generate 10 styles for each (C#, L#, P#) triple', () => {
      const selectedTriples = {
        'C1_L1': ['P1', 'P3'],
        'C4_L2': ['P2'],
      };
      const matrix = service.calculateRound4Matrix(selectedTriples);

      expect(matrix).toHaveLength(30); // 3 triples × 10 styles
      expect(matrix.filter((m) => m.compositionCode === 'C1' && m.lightCode === 'L1' && m.paletteCode === 'P1')).toHaveLength(10);
      expect(matrix.filter((m) => m.compositionCode === 'C1' && m.lightCode === 'L1' && m.paletteCode === 'P3')).toHaveLength(10);
      expect(matrix.filter((m) => m.compositionCode === 'C4' && m.lightCode === 'L2' && m.paletteCode === 'P2')).toHaveLength(10);
    });
  });

  describe('generateRoundSketches', () => {
    it('should generate Round 1 sketches', async () => {
      jest.spyOn(anchorsRepository, 'findOne').mockResolvedValue(mockAnchor as Anchor);
      jest.spyOn(mockAIService, 'generateSketches').mockResolvedValue([
        {
          anchorId: 'anchor-1',
          phase: SketchPhase.FUNNEL_ROUND_1,
          compositionCode: 'C1',
          lightCode: 'L1',
          paletteCode: 'P1',
          styleCode: 'S1',
          promptText: 'Test prompt',
          imageUrl: 'https://example.com/image.jpg',
          selected: false,
        },
      ]);
      jest.spyOn(sketchesService, 'create').mockResolvedValue({ id: 'sketch-1' } as Sketch);

      const result = await service.generateRoundSketches('anchor-1', 1, null);

      expect(result).toHaveLength(1);
      expect(mockAIService.generateSketches).toHaveBeenCalledWith(
        'anchor-1',
        'A test narrative',
        expect.arrayContaining([
          expect.objectContaining({ compositionCode: 'C1', lightCode: 'L1', paletteCode: 'P1', styleCode: 'S1' }),
        ]),
        SketchPhase.FUNNEL_ROUND_1,
      );
    });

    it('should generate Round 2 sketches with selections', async () => {
      jest.spyOn(anchorsRepository, 'findOne').mockResolvedValue(mockAnchor as Anchor);
      jest.spyOn(mockAIService, 'generateSketches').mockResolvedValue([]);
      jest.spyOn(sketchesService, 'create').mockResolvedValue({ id: 'sketch-1' } as Sketch);

      const selections = ['C1', 'C4'];
      await service.generateRoundSketches('anchor-1', 2, selections);

      expect(mockAIService.generateSketches).toHaveBeenCalledWith(
        'anchor-1',
        'A test narrative',
        expect.arrayContaining([
          expect.objectContaining({ compositionCode: 'C1' }),
          expect.objectContaining({ compositionCode: 'C4' }),
        ]),
        SketchPhase.FUNNEL_ROUND_2,
      );
    });

    it('should throw NotFoundException if anchor not found', async () => {
      jest.spyOn(anchorsRepository, 'findOne').mockResolvedValue(null);

      await expect(service.generateRoundSketches('invalid-id', 1, null)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException for invalid round', async () => {
      jest.spyOn(anchorsRepository, 'findOne').mockResolvedValue(mockAnchor as Anchor);

      await expect(service.generateRoundSketches('anchor-1', 5 as any, null)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('getFunnelState', () => {
    it('should return complete funnel state for Round 1', async () => {
      const anchor = {
        ...mockAnchor,
        status: AnchorStatus.FUNNEL_ROUND_1,
      } as Anchor;

      jest.spyOn(anchorsRepository, 'findOne').mockResolvedValue(anchor);
      jest.spyOn(sketchesRepository, 'find').mockResolvedValue([]);
      jest.spyOn(sketchesRepository, 'count').mockResolvedValue(8);

      const result = await service.getFunnelState('anchor-1');

      expect(result).toMatchObject({
        anchorId: 'anchor-1',
        currentRound: 1,
        round1Selections: [],
        round2Selections: {},
        round3Selections: {},
        round4Selections: [],
        progressMetrics: expect.objectContaining({
          currentRound: 1,
          totalSketchesGenerated: 8,
        }),
      });
    });

    it('should throw NotFoundException if anchor not found', async () => {
      jest.spyOn(anchorsRepository, 'findOne').mockResolvedValue(null);

      await expect(service.getFunnelState('invalid-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('getRoundSketchesGrouped', () => {
    it('should group sketches by composition code', async () => {
      const mockSketches = [
        { id: '1', compositionCode: 'C1', selected: false } as Sketch,
        { id: '2', compositionCode: 'C1', selected: true } as Sketch,
        { id: '3', compositionCode: 'C2', selected: false } as Sketch,
      ];

      jest.spyOn(sketchesRepository, 'find').mockResolvedValue(mockSketches);

      const result = await service.getRoundSketchesGrouped('anchor-1', 1, 'composition');

      expect(result.groupBy).toBe('composition');
      expect(result.groups).toHaveLength(2);
      expect(result.groups[0]).toMatchObject({
        code: 'C1',
        totalCount: 2,
        selectedCount: 1,
      });
      expect(result.groups[1]).toMatchObject({
        code: 'C2',
        totalCount: 1,
        selectedCount: 0,
      });
    });

    it('should group sketches by light code', async () => {
      const mockSketches = [
        { id: '1', lightCode: 'L1', selected: false } as Sketch,
        { id: '2', lightCode: 'L2', selected: false } as Sketch,
      ];

      jest.spyOn(sketchesRepository, 'find').mockResolvedValue(mockSketches);

      const result = await service.getRoundSketchesGrouped('anchor-1', 2, 'light');

      expect(result.groupBy).toBe('light');
      expect(result.groups).toHaveLength(2);
    });
  });
});

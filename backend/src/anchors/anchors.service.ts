import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Anchor, AnchorStatus } from './entities/anchor.entity';
import { CreateAnchorDto } from './dto/create-anchor.dto';
import { UpdateAnchorDto } from './dto/update-anchor.dto';

@Injectable()
export class AnchorsService {
  private readonly stateTransitions: Record<AnchorStatus, AnchorStatus[]> = {
    [AnchorStatus.DRAFT]: [AnchorStatus.ROUGH_SKETCHES],
    [AnchorStatus.ROUGH_SKETCHES]: [AnchorStatus.FUNNEL_ROUND_1],
    [AnchorStatus.FUNNEL_ROUND_1]: [AnchorStatus.FUNNEL_ROUND_2],
    [AnchorStatus.FUNNEL_ROUND_2]: [AnchorStatus.FUNNEL_ROUND_3],
    [AnchorStatus.FUNNEL_ROUND_3]: [AnchorStatus.FUNNEL_ROUND_4],
    [AnchorStatus.FUNNEL_ROUND_4]: [AnchorStatus.VARIANT_MATRIX],
    [AnchorStatus.VARIANT_MATRIX]: [AnchorStatus.VARIANT_GENERATION],
    [AnchorStatus.VARIANT_GENERATION]: [AnchorStatus.PORTFOLIO_SELECTION],
    [AnchorStatus.PORTFOLIO_SELECTION]: [AnchorStatus.COMPLETE],
    [AnchorStatus.COMPLETE]: [],
  };

  constructor(
    @InjectRepository(Anchor)
    private anchorsRepository: Repository<Anchor>,
  ) {}

  async create(createAnchorDto: CreateAnchorDto): Promise<Anchor> {
    const anchor = this.anchorsRepository.create({
      code: createAnchorDto.code,
      name: createAnchorDto.name,
      region: { id: createAnchorDto.regionId },
      baseNarrative: createAnchorDto.baseNarrative,
      loreConstants: createAnchorDto.loreConstants,
      geographyConstants: createAnchorDto.geographyConstants,
      materialConstants: createAnchorDto.materialConstants,
      moodAtmosphere: createAnchorDto.moodAtmosphere,
    });
    return this.anchorsRepository.save(anchor);
  }

  async findAll(status?: AnchorStatus): Promise<Anchor[]> {
    const where = status ? { status } : {};
    return this.anchorsRepository.find({
      where,
      relations: ['region', 'sketches', 'variants'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Anchor> {
    const anchor = await this.anchorsRepository.findOne({
      where: { id },
      relations: ['region', 'sketches', 'variants'],
    });

    if (!anchor) {
      throw new NotFoundException(`Anchor with ID ${id} not found`);
    }

    return anchor;
  }

  async update(id: string, updateAnchorDto: UpdateAnchorDto): Promise<Anchor> {
    const anchor = await this.findOne(id);

    if (updateAnchorDto.regionId) {
      anchor.region = { id: updateAnchorDto.regionId } as any;
    }

    Object.assign(anchor, {
      code: updateAnchorDto.code,
      name: updateAnchorDto.name,
      baseNarrative: updateAnchorDto.baseNarrative,
      loreConstants: updateAnchorDto.loreConstants,
      geographyConstants: updateAnchorDto.geographyConstants,
      materialConstants: updateAnchorDto.materialConstants,
      moodAtmosphere: updateAnchorDto.moodAtmosphere,
    });

    return this.anchorsRepository.save(anchor);
  }

  async remove(id: string): Promise<void> {
    const anchor = await this.findOne(id);
    await this.anchorsRepository.remove(anchor);
  }

  async advanceState(id: string): Promise<Anchor> {
    const anchor = await this.findOne(id);
    const currentStatus = anchor.status;
    const allowedTransitions = this.stateTransitions[currentStatus];

    if (allowedTransitions.length === 0) {
      throw new BadRequestException(
        `Anchor is already in final state: ${currentStatus}`,
      );
    }

    const nextStatus = allowedTransitions[0];
    anchor.status = nextStatus;

    return this.anchorsRepository.save(anchor);
  }
}

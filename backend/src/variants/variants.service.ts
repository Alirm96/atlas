import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Variant, VariantStatus } from './entities/variant.entity';
import { PromptVersion } from './entities/prompt-version.entity';
import { CreateVariantDto } from './dto/create-variant.dto';
import { UpdateVariantDto } from './dto/update-variant.dto';
import { CreatePromptVersionDto } from './dto/create-prompt-version.dto';

@Injectable()
export class VariantsService {
  constructor(
    @InjectRepository(Variant)
    private variantsRepository: Repository<Variant>,
    @InjectRepository(PromptVersion)
    private promptVersionsRepository: Repository<PromptVersion>,
  ) {}

  async create(createVariantDto: CreateVariantDto): Promise<Variant> {
    const variant = this.variantsRepository.create({
      anchor: { id: createVariantDto.anchorId },
      variantNumber: createVariantDto.variantNumber,
      compositionCode: createVariantDto.compositionCode,
      lightCode: createVariantDto.lightCode,
      paletteCode: createVariantDto.paletteCode,
      styleCode: createVariantDto.styleCode,
      finalImageUrl: createVariantDto.finalImageUrl,
      inPortfolio: createVariantDto.inPortfolio ?? false,
    });
    return this.variantsRepository.save(variant);
  }

  async findAll(
    anchorId?: string,
    status?: VariantStatus,
    inPortfolio?: boolean,
  ): Promise<Variant[]> {
    const where: any = {};
    if (anchorId) where.anchor = { id: anchorId };
    if (status) where.status = status;
    if (inPortfolio !== undefined) where.inPortfolio = inPortfolio;

    return this.variantsRepository.find({
      where,
      relations: ['anchor', 'promptVersions'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Variant> {
    const variant = await this.variantsRepository.findOne({
      where: { id },
      relations: ['anchor', 'promptVersions'],
    });

    if (!variant) {
      throw new NotFoundException(`Variant with ID ${id} not found`);
    }

    return variant;
  }

  async update(id: string, updateVariantDto: UpdateVariantDto): Promise<Variant> {
    const variant = await this.findOne(id);

    if (updateVariantDto.anchorId) {
      variant.anchor = { id: updateVariantDto.anchorId } as any;
    }

    Object.assign(variant, {
      variantNumber: updateVariantDto.variantNumber,
      compositionCode: updateVariantDto.compositionCode,
      lightCode: updateVariantDto.lightCode,
      paletteCode: updateVariantDto.paletteCode,
      styleCode: updateVariantDto.styleCode,
      finalImageUrl: updateVariantDto.finalImageUrl,
      inPortfolio: updateVariantDto.inPortfolio,
    });

    return this.variantsRepository.save(variant);
  }

  async remove(id: string): Promise<void> {
    const variant = await this.findOne(id);
    await this.variantsRepository.remove(variant);
  }

  async updateStatus(id: string, status: VariantStatus): Promise<Variant> {
    const variant = await this.findOne(id);
    variant.status = status;
    return this.variantsRepository.save(variant);
  }

  async addToPortfolio(id: string, inPortfolio: boolean): Promise<Variant> {
    const variant = await this.findOne(id);
    variant.inPortfolio = inPortfolio;
    return this.variantsRepository.save(variant);
  }

  // PromptVersion methods
  async createPromptVersion(
    createPromptVersionDto: CreatePromptVersionDto,
  ): Promise<PromptVersion> {
    const promptVersion = this.promptVersionsRepository.create({
      variant: { id: createPromptVersionDto.variantId },
      versionNumber: createPromptVersionDto.versionNumber,
      promptText: createPromptVersionDto.promptText,
      textAiInstruction: createPromptVersionDto.textAiInstruction,
      imageUrl: createPromptVersionDto.imageUrl,
      isKeeper: createPromptVersionDto.isKeeper ?? false,
      notes: createPromptVersionDto.notes,
    });
    return this.promptVersionsRepository.save(promptVersion);
  }

  async findAllPromptVersions(variantId: string): Promise<PromptVersion[]> {
    return this.promptVersionsRepository.find({
      where: { variant: { id: variantId } },
      order: { versionNumber: 'ASC' },
    });
  }

  async findOnePromptVersion(id: string): Promise<PromptVersion> {
    const promptVersion = await this.promptVersionsRepository.findOne({
      where: { id },
      relations: ['variant'],
    });

    if (!promptVersion) {
      throw new NotFoundException(`PromptVersion with ID ${id} not found`);
    }

    return promptVersion;
  }

  async markPromptVersionAsKeeper(
    id: string,
    isKeeper: boolean,
  ): Promise<PromptVersion> {
    const promptVersion = await this.findOnePromptVersion(id);
    promptVersion.isKeeper = isKeeper;
    return this.promptVersionsRepository.save(promptVersion);
  }
}

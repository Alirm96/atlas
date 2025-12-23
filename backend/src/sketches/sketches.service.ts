import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sketch, SketchPhase } from './entities/sketch.entity';
import { CreateSketchDto } from './dto/create-sketch.dto';
import { UpdateSketchDto } from './dto/update-sketch.dto';

@Injectable()
export class SketchesService {
  constructor(
    @InjectRepository(Sketch)
    private sketchesRepository: Repository<Sketch>,
  ) {}

  async create(createSketchDto: CreateSketchDto): Promise<Sketch> {
    const sketch = this.sketchesRepository.create({
      anchor: { id: createSketchDto.anchorId },
      phase: createSketchDto.phase,
      compositionCode: createSketchDto.compositionCode,
      lightCode: createSketchDto.lightCode,
      paletteCode: createSketchDto.paletteCode,
      styleCode: createSketchDto.styleCode,
      promptText: createSketchDto.promptText,
      imageUrl: createSketchDto.imageUrl,
      selected: createSketchDto.selected ?? false,
      notes: createSketchDto.notes,
    });
    return this.sketchesRepository.save(sketch);
  }

  async findAll(
    anchorId?: string,
    phase?: SketchPhase,
    selected?: boolean,
  ): Promise<Sketch[]> {
    const where: any = {};
    if (anchorId) where.anchor = { id: anchorId };
    if (phase) where.phase = phase;
    if (selected !== undefined) where.selected = selected;

    return this.sketchesRepository.find({
      where,
      relations: ['anchor'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Sketch> {
    const sketch = await this.sketchesRepository.findOne({
      where: { id },
      relations: ['anchor'],
    });

    if (!sketch) {
      throw new NotFoundException(`Sketch with ID ${id} not found`);
    }

    return sketch;
  }

  async update(id: string, updateSketchDto: UpdateSketchDto): Promise<Sketch> {
    const sketch = await this.findOne(id);

    if (updateSketchDto.anchorId) {
      sketch.anchor = { id: updateSketchDto.anchorId } as any;
    }

    Object.assign(sketch, {
      phase: updateSketchDto.phase,
      compositionCode: updateSketchDto.compositionCode,
      lightCode: updateSketchDto.lightCode,
      paletteCode: updateSketchDto.paletteCode,
      styleCode: updateSketchDto.styleCode,
      promptText: updateSketchDto.promptText,
      imageUrl: updateSketchDto.imageUrl,
      selected: updateSketchDto.selected,
      notes: updateSketchDto.notes,
    });

    return this.sketchesRepository.save(sketch);
  }

  async remove(id: string): Promise<void> {
    const sketch = await this.findOne(id);
    await this.sketchesRepository.remove(sketch);
  }

  async markAsSelected(id: string, selected: boolean): Promise<Sketch> {
    const sketch = await this.findOne(id);
    sketch.selected = selected;
    return this.sketchesRepository.save(sketch);
  }

  async bulkUpdate(ids: string[], updateSketchDto: UpdateSketchDto): Promise<Sketch[]> {
    const updatePromises = ids.map((id) => this.update(id, updateSketchDto));
    return Promise.all(updatePromises);
  }

  async batchMarkSelected(ids: string[], selected: boolean): Promise<Sketch[]> {
    const markPromises = ids.map((id) => this.markAsSelected(id, selected));
    return Promise.all(markPromises);
  }
}

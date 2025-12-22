import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sketch } from '../sketches/entities/sketch.entity';
import { PromptVersion } from '../variants/entities/prompt-version.entity';

export interface SearchResult {
  sketches: Sketch[];
  promptVersions: PromptVersion[];
  totalCount: number;
}

@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(Sketch)
    private sketchesRepository: Repository<Sketch>,
    @InjectRepository(PromptVersion)
    private promptVersionsRepository: Repository<PromptVersion>,
  ) {}

  async searchPrompts(query: string, limit: number = 20): Promise<SearchResult> {
    // Convert query to tsquery format
    const tsquery = query
      .trim()
      .split(/\s+/)
      .map((term) => `${term}:*`)
      .join(' & ');

    // Search in sketches
    const sketches = await this.sketchesRepository
      .createQueryBuilder('sketch')
      .leftJoinAndSelect('sketch.anchor', 'anchor')
      .where(`sketch.prompt_search @@ to_tsquery('english', :tsquery)`, {
        tsquery,
      })
      .orderBy(
        `ts_rank(sketch.prompt_search, to_tsquery('english', :tsquery))`,
        'DESC',
      )
      .limit(limit)
      .getMany();

    // Search in prompt_versions
    const promptVersions = await this.promptVersionsRepository
      .createQueryBuilder('promptVersion')
      .leftJoinAndSelect('promptVersion.variant', 'variant')
      .where(
        `promptVersion.prompt_search @@ to_tsquery('english', :tsquery)`,
        { tsquery },
      )
      .orderBy(
        `ts_rank(promptVersion.prompt_search, to_tsquery('english', :tsquery))`,
        'DESC',
      )
      .limit(limit)
      .getMany();

    return {
      sketches,
      promptVersions,
      totalCount: sketches.length + promptVersions.length,
    };
  }
}

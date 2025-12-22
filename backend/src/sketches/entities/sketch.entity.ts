import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Anchor } from '../../anchors/entities/anchor.entity';

export enum SketchPhase {
  ROUGH = 'rough',
  FUNNEL_ROUND_1 = 'funnel_round_1',
  FUNNEL_ROUND_2 = 'funnel_round_2',
  FUNNEL_ROUND_3 = 'funnel_round_3',
  FUNNEL_ROUND_4 = 'funnel_round_4',
}

@Entity('sketches')
@Index(['anchorId'])
@Index(['phase'])
@Index(['selected'])
@Index(['compositionCode'])
@Index(['lightCode'])
@Index(['paletteCode'])
@Index(['styleCode'])
export class Sketch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'anchor_id', type: 'uuid' })
  anchorId: string;

  @Column({
    type: 'enum',
    enum: SketchPhase,
  })
  phase: SketchPhase;

  @Column({ name: 'composition_code', type: 'varchar', length: 10, nullable: true })
  compositionCode: string;

  @Column({ name: 'light_code', type: 'varchar', length: 10, nullable: true })
  lightCode: string;

  @Column({ name: 'palette_code', type: 'varchar', length: 10, nullable: true })
  paletteCode: string;

  @Column({ name: 'style_code', type: 'varchar', length: 10, nullable: true })
  styleCode: string;

  @Column({ name: 'prompt_text', type: 'text' })
  promptText: string;

  // Full-text search vector (updated by trigger)
  @Column({ name: 'prompt_search', type: 'tsvector', nullable: true, select: false })
  promptSearch: any;

  @Column({ name: 'image_url', type: 'varchar', length: 500 })
  imageUrl: string;

  @Column({ type: 'boolean', default: false })
  selected: boolean;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relationships
  @ManyToOne(() => Anchor, (anchor) => anchor.sketches, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'anchor_id' })
  anchor: Anchor;
}

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Region } from '../../regions/entities/region.entity';
import { Sketch } from '../../sketches/entities/sketch.entity';
import { Variant } from '../../variants/entities/variant.entity';

export enum AnchorStatus {
  DRAFT = 'draft',
  ROUGH_SKETCHES = 'rough_sketches',
  FUNNEL_ROUND_1 = 'funnel_round_1',
  FUNNEL_ROUND_2 = 'funnel_round_2',
  FUNNEL_ROUND_3 = 'funnel_round_3',
  FUNNEL_ROUND_4 = 'funnel_round_4',
  VARIANT_MATRIX = 'variant_matrix',
  VARIANT_GENERATION = 'variant_generation',
  PORTFOLIO_SELECTION = 'portfolio_selection',
  COMPLETE = 'complete',
}

@Entity('anchors')
export class Anchor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 10, unique: true })
  code: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'region_id', type: 'uuid' })
  regionId: string;

  @Column({ name: 'base_narrative', type: 'text', nullable: true })
  baseNarrative: string;

  @Column({ name: 'lore_constants', type: 'jsonb', nullable: true })
  loreConstants: Record<string, any>;

  @Column({ name: 'geography_constants', type: 'jsonb', nullable: true })
  geographyConstants: Record<string, any>;

  @Column({ name: 'material_constants', type: 'jsonb', nullable: true })
  materialConstants: Record<string, any>;

  @Column({ name: 'mood_atmosphere', type: 'jsonb', nullable: true })
  moodAtmosphere: Record<string, any>;

  @Column({
    type: 'enum',
    enum: AnchorStatus,
    default: AnchorStatus.DRAFT,
  })
  status: AnchorStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relationships
  @ManyToOne(() => Region, (region) => region.anchors, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'region_id' })
  region: Region;

  @OneToMany(() => Sketch, (sketch) => sketch.anchor)
  sketches: Sketch[];

  @OneToMany(() => Variant, (variant) => variant.anchor)
  variants: Variant[];
}

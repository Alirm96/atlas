import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { Anchor } from '../../anchors/entities/anchor.entity';
import { PromptVersion } from './prompt-version.entity';

export enum VariantStatus {
  PLANNED = 'planned',
  ITERATING = 'iterating',
  COMPLETE = 'complete',
}

@Entity('variants')
@Index(['anchorId'])
@Index(['status'])
@Index(['inPortfolio'])
@Unique(['anchorId', 'variantNumber'])
export class Variant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'anchor_id', type: 'uuid' })
  anchorId: string;

  @Column({ name: 'variant_number', type: 'integer' })
  variantNumber: number;

  @Column({ name: 'composition_code', type: 'varchar', length: 10 })
  compositionCode: string;

  @Column({ name: 'light_code', type: 'varchar', length: 10 })
  lightCode: string;

  @Column({ name: 'palette_code', type: 'varchar', length: 10 })
  paletteCode: string;

  @Column({ name: 'style_code', type: 'varchar', length: 10 })
  styleCode: string;

  @Column({
    type: 'enum',
    enum: VariantStatus,
    default: VariantStatus.PLANNED,
  })
  status: VariantStatus;

  @Column({ name: 'final_image_url', type: 'varchar', length: 500, nullable: true })
  finalImageUrl: string;

  @Column({ name: 'in_portfolio', type: 'boolean', default: false })
  inPortfolio: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relationships
  @ManyToOne(() => Anchor, (anchor) => anchor.variants, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'anchor_id' })
  anchor: Anchor;

  @OneToMany(() => PromptVersion, (promptVersion) => promptVersion.variant)
  promptVersions: PromptVersion[];
}

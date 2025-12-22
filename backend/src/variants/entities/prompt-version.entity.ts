import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { Variant } from './variant.entity';

@Entity('prompt_versions')
@Index(['variantId'])
@Index(['isKeeper'])
@Unique(['variantId', 'versionNumber'])
export class PromptVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'variant_id', type: 'uuid' })
  variantId: string;

  @Column({ name: 'version_number', type: 'integer' })
  versionNumber: number;

  @Column({ name: 'prompt_text', type: 'text' })
  promptText: string;

  // Full-text search vector (updated by trigger)
  @Column({ name: 'prompt_search', type: 'tsvector', nullable: true, select: false })
  promptSearch: any;

  @Column({ name: 'text_ai_instruction', type: 'text', nullable: true })
  textAiInstruction: string;

  @Column({ name: 'image_url', type: 'varchar', length: 500 })
  imageUrl: string;

  @Column({ name: 'is_keeper', type: 'boolean', default: false })
  isKeeper: boolean;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relationships
  @ManyToOne(() => Variant, (variant) => variant.promptVersions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'variant_id' })
  variant: Variant;
}

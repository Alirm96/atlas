import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1704067200000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create regions table
    await queryRunner.query(`
      CREATE TABLE regions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL UNIQUE,
        description TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // Create anchors table
    await queryRunner.query(`
      CREATE TABLE anchors (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        code VARCHAR(10) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        region_id UUID NOT NULL,
        base_narrative TEXT,
        lore_constants JSONB,
        geography_constants JSONB,
        material_constants JSONB,
        mood_atmosphere JSONB,
        status VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN (
          'draft',
          'rough_sketches',
          'funnel_round_1',
          'funnel_round_2',
          'funnel_round_3',
          'funnel_round_4',
          'variant_matrix',
          'variant_generation',
          'portfolio_selection',
          'complete'
        )),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_anchors_region
          FOREIGN KEY (region_id)
          REFERENCES regions(id)
          ON DELETE CASCADE
      )
    `);

    // Create sketches table
    await queryRunner.query(`
      CREATE TABLE sketches (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        anchor_id UUID NOT NULL,
        phase VARCHAR(50) NOT NULL CHECK (phase IN (
          'rough',
          'funnel_round_1',
          'funnel_round_2',
          'funnel_round_3',
          'funnel_round_4'
        )),
        composition_code VARCHAR(10),
        light_code VARCHAR(10),
        palette_code VARCHAR(10),
        style_code VARCHAR(10),
        prompt_text TEXT NOT NULL,
        prompt_search TSVECTOR,
        image_url VARCHAR(500) NOT NULL,
        selected BOOLEAN NOT NULL DEFAULT FALSE,
        notes TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_sketches_anchor
          FOREIGN KEY (anchor_id)
          REFERENCES anchors(id)
          ON DELETE CASCADE
      )
    `);

    // Create variants table
    await queryRunner.query(`
      CREATE TABLE variants (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        anchor_id UUID NOT NULL,
        variant_number INTEGER NOT NULL,
        composition_code VARCHAR(10) NOT NULL,
        light_code VARCHAR(10) NOT NULL,
        palette_code VARCHAR(10) NOT NULL,
        style_code VARCHAR(10) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'planned' CHECK (status IN (
          'planned',
          'iterating',
          'complete'
        )),
        final_image_url VARCHAR(500),
        in_portfolio BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_variants_anchor
          FOREIGN KEY (anchor_id)
          REFERENCES anchors(id)
          ON DELETE CASCADE,
        CONSTRAINT uq_variants_anchor_number
          UNIQUE (anchor_id, variant_number)
      )
    `);

    // Create prompt_versions table
    await queryRunner.query(`
      CREATE TABLE prompt_versions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        variant_id UUID NOT NULL,
        version_number INTEGER NOT NULL,
        prompt_text TEXT NOT NULL,
        prompt_search TSVECTOR,
        text_ai_instruction TEXT,
        image_url VARCHAR(500) NOT NULL,
        is_keeper BOOLEAN NOT NULL DEFAULT FALSE,
        notes TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT fk_prompt_versions_variant
          FOREIGN KEY (variant_id)
          REFERENCES variants(id)
          ON DELETE CASCADE,
        CONSTRAINT uq_prompt_versions_variant_number
          UNIQUE (variant_id, version_number)
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS prompt_versions CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS variants CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS sketches CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS anchors CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS regions CASCADE`);
  }
}

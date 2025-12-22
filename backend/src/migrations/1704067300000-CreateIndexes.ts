import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateIndexes1704067300000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Anchors indexes
    await queryRunner.query(`CREATE INDEX idx_anchors_region_id ON anchors(region_id)`);
    await queryRunner.query(`CREATE INDEX idx_anchors_status ON anchors(status)`);

    // Sketches indexes
    await queryRunner.query(`CREATE INDEX idx_sketches_anchor_id ON sketches(anchor_id)`);
    await queryRunner.query(`CREATE INDEX idx_sketches_phase ON sketches(phase)`);
    await queryRunner.query(`CREATE INDEX idx_sketches_selected ON sketches(selected)`);
    await queryRunner.query(
      `CREATE INDEX idx_sketches_composition_code ON sketches(composition_code)`,
    );
    await queryRunner.query(`CREATE INDEX idx_sketches_light_code ON sketches(light_code)`);
    await queryRunner.query(`CREATE INDEX idx_sketches_palette_code ON sketches(palette_code)`);
    await queryRunner.query(`CREATE INDEX idx_sketches_style_code ON sketches(style_code)`);

    // Variants indexes
    await queryRunner.query(`CREATE INDEX idx_variants_anchor_id ON variants(anchor_id)`);
    await queryRunner.query(`CREATE INDEX idx_variants_status ON variants(status)`);
    await queryRunner.query(`CREATE INDEX idx_variants_in_portfolio ON variants(in_portfolio)`);

    // Prompt versions indexes
    await queryRunner.query(
      `CREATE INDEX idx_prompt_versions_variant_id ON prompt_versions(variant_id)`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_prompt_versions_is_keeper ON prompt_versions(is_keeper)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS idx_prompt_versions_is_keeper`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_prompt_versions_variant_id`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_variants_in_portfolio`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_variants_status`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_variants_anchor_id`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_style_code`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_palette_code`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_light_code`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_composition_code`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_selected`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_phase`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_anchor_id`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_anchors_status`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_anchors_region_id`);
  }
}

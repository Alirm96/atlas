import { MigrationInterface, QueryRunner } from 'typeorm';

export class FullTextSearch1704067400000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create GIN indexes for tsvector columns
    await queryRunner.query(`
      CREATE INDEX idx_sketches_prompt_search
      ON sketches
      USING GIN (prompt_search)
    `);

    await queryRunner.query(`
      CREATE INDEX idx_prompt_versions_search
      ON prompt_versions
      USING GIN (prompt_search)
    `);

    // Create trigger function for sketches
    await queryRunner.query(`
      CREATE FUNCTION sketches_prompt_search_trigger() RETURNS trigger AS $$
      begin
        new.prompt_search :=
          to_tsvector('pg_catalog.english', coalesce(new.prompt_text,''));
        return new;
      end
      $$ LANGUAGE plpgsql;
    `);

    // Create trigger function for prompt_versions
    await queryRunner.query(`
      CREATE FUNCTION prompt_versions_search_trigger() RETURNS trigger AS $$
      begin
        new.prompt_search :=
          to_tsvector('pg_catalog.english', coalesce(new.prompt_text,''));
        return new;
      end
      $$ LANGUAGE plpgsql;
    `);

    // Create triggers
    await queryRunner.query(`
      CREATE TRIGGER trig_sketches_prompt_search
      BEFORE INSERT OR UPDATE ON sketches
      FOR EACH ROW EXECUTE FUNCTION sketches_prompt_search_trigger()
    `);

    await queryRunner.query(`
      CREATE TRIGGER trig_prompt_versions_search
      BEFORE INSERT OR UPDATE ON prompt_versions
      FOR EACH ROW EXECUTE FUNCTION prompt_versions_search_trigger()
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TRIGGER IF EXISTS trig_prompt_versions_search ON prompt_versions`);
    await queryRunner.query(`DROP TRIGGER IF EXISTS trig_sketches_prompt_search ON sketches`);
    await queryRunner.query(`DROP FUNCTION IF EXISTS prompt_versions_search_trigger`);
    await queryRunner.query(`DROP FUNCTION IF EXISTS sketches_prompt_search_trigger`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_prompt_versions_search`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_sketches_prompt_search`);
  }
}

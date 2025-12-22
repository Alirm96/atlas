import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Variant } from './entities/variant.entity';
import { PromptVersion } from './entities/prompt-version.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Variant, PromptVersion])],
  exports: [TypeOrmModule],
})
export class VariantsModule {}

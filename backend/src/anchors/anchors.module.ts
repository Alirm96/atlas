import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Anchor } from './entities/anchor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Anchor])],
  exports: [TypeOrmModule],
})
export class AnchorsModule {}

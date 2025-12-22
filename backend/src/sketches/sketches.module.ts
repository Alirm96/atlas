import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sketch } from './entities/sketch.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Sketch])],
  exports: [TypeOrmModule],
})
export class SketchesModule {}

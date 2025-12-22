import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sketch } from './entities/sketch.entity';
import { SketchesController } from './sketches.controller';
import { SketchesService } from './sketches.service';

@Module({
  imports: [TypeOrmModule.forFeature([Sketch])],
  controllers: [SketchesController],
  providers: [SketchesService],
  exports: [TypeOrmModule, SketchesService],
})
export class SketchesModule {}

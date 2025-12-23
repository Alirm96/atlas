import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FunnelController } from './funnel.controller';
import { FunnelService } from './funnel.service';
import { Anchor } from '../anchors/entities/anchor.entity';
import { Sketch } from '../sketches/entities/sketch.entity';
import { SketchesModule } from '../sketches/sketches.module';
import { AnchorsModule } from '../anchors/anchors.module';
import { MockAIService } from '../ai/mock-ai.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Anchor, Sketch]),
    SketchesModule,
    AnchorsModule,
  ],
  controllers: [FunnelController],
  providers: [FunnelService, MockAIService],
  exports: [FunnelService],
})
export class FunnelModule {}

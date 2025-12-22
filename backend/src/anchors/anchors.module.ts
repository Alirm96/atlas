import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Anchor } from './entities/anchor.entity';
import { AnchorsController } from './anchors.controller';
import { AnchorsService } from './anchors.service';

@Module({
  imports: [TypeOrmModule.forFeature([Anchor])],
  controllers: [AnchorsController],
  providers: [AnchorsService],
  exports: [TypeOrmModule, AnchorsService],
})
export class AnchorsModule {}

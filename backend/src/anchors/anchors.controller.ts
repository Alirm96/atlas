import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AnchorsService } from './anchors.service';
import { CreateAnchorDto } from './dto/create-anchor.dto';
import { UpdateAnchorDto } from './dto/update-anchor.dto';
import { AnchorStatus } from './entities/anchor.entity';

@Controller('anchors')
export class AnchorsController {
  constructor(private readonly anchorsService: AnchorsService) {}

  @Post()
  create(@Body() createAnchorDto: CreateAnchorDto) {
    return this.anchorsService.create(createAnchorDto);
  }

  @Get()
  findAll(@Query('status') status?: AnchorStatus) {
    return this.anchorsService.findAll(status);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.anchorsService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAnchorDto: UpdateAnchorDto,
  ) {
    return this.anchorsService.update(id, updateAnchorDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.anchorsService.remove(id);
  }

  @Post(':id/advance-state')
  advanceState(@Param('id', ParseUUIDPipe) id: string) {
    return this.anchorsService.advanceState(id);
  }
}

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
  ParseBoolPipe,
} from '@nestjs/common';
import { SketchesService } from './sketches.service';
import { CreateSketchDto } from './dto/create-sketch.dto';
import { UpdateSketchDto } from './dto/update-sketch.dto';
import { SketchPhase } from './entities/sketch.entity';

@Controller('sketches')
export class SketchesController {
  constructor(private readonly sketchesService: SketchesService) {}

  @Post()
  create(@Body() createSketchDto: CreateSketchDto) {
    return this.sketchesService.create(createSketchDto);
  }

  @Get()
  findAll(
    @Query('anchorId') anchorId?: string,
    @Query('phase') phase?: SketchPhase,
    @Query('selected') selected?: string,
  ) {
    const selectedBool = selected === 'true' ? true : selected === 'false' ? false : undefined;
    return this.sketchesService.findAll(anchorId, phase, selectedBool);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.sketchesService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateSketchDto: UpdateSketchDto,
  ) {
    return this.sketchesService.update(id, updateSketchDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.sketchesService.remove(id);
  }

  @Post(':id/select')
  markAsSelected(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('selected', ParseBoolPipe) selected: boolean,
  ) {
    return this.sketchesService.markAsSelected(id, selected);
  }

  @Post('bulk')
  bulkUpdate(
    @Body() bulkUpdateDto: { ids: string[]; data: UpdateSketchDto },
  ) {
    return this.sketchesService.bulkUpdate(bulkUpdateDto.ids, bulkUpdateDto.data);
  }
}

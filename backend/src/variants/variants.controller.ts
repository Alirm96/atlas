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
import { VariantsService } from './variants.service';
import { CreateVariantDto } from './dto/create-variant.dto';
import { UpdateVariantDto } from './dto/update-variant.dto';
import { CreatePromptVersionDto } from './dto/create-prompt-version.dto';
import { VariantStatus } from './entities/variant.entity';

@Controller('variants')
export class VariantsController {
  constructor(private readonly variantsService: VariantsService) {}

  @Post()
  create(@Body() createVariantDto: CreateVariantDto) {
    return this.variantsService.create(createVariantDto);
  }

  @Get()
  findAll(
    @Query('anchorId') anchorId?: string,
    @Query('status') status?: VariantStatus,
    @Query('inPortfolio') inPortfolio?: string,
  ) {
    const inPortfolioBool =
      inPortfolio === 'true' ? true : inPortfolio === 'false' ? false : undefined;
    return this.variantsService.findAll(anchorId, status, inPortfolioBool);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.variantsService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateVariantDto: UpdateVariantDto,
  ) {
    return this.variantsService.update(id, updateVariantDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.variantsService.remove(id);
  }

  @Post(':id/status')
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: VariantStatus,
  ) {
    return this.variantsService.updateStatus(id, status);
  }

  @Post(':id/portfolio')
  addToPortfolio(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('inPortfolio') inPortfolio: boolean,
  ) {
    return this.variantsService.addToPortfolio(id, inPortfolio);
  }

  // PromptVersion endpoints
  @Post('prompt-versions')
  createPromptVersion(@Body() createPromptVersionDto: CreatePromptVersionDto) {
    return this.variantsService.createPromptVersion(createPromptVersionDto);
  }

  @Get(':variantId/prompt-versions')
  findAllPromptVersions(@Param('variantId', ParseUUIDPipe) variantId: string) {
    return this.variantsService.findAllPromptVersions(variantId);
  }

  @Get('prompt-versions/:id')
  findOnePromptVersion(@Param('id', ParseUUIDPipe) id: string) {
    return this.variantsService.findOnePromptVersion(id);
  }

  @Post('prompt-versions/:id/keeper')
  markPromptVersionAsKeeper(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('isKeeper') isKeeper: boolean,
  ) {
    return this.variantsService.markPromptVersionAsKeeper(id, isKeeper);
  }
}

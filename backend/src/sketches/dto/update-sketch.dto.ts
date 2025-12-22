import { PartialType } from '@nestjs/mapped-types';
import { CreateSketchDto } from './create-sketch.dto';

export class UpdateSketchDto extends PartialType(CreateSketchDto) {}

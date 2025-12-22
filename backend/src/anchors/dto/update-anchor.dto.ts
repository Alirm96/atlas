import { PartialType } from '@nestjs/mapped-types';
import { CreateAnchorDto } from './create-anchor.dto';

export class UpdateAnchorDto extends PartialType(CreateAnchorDto) {}

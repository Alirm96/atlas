import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'AI Artistic Atlas API - Ready for production pipeline';
  }
}

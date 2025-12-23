import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RegionsModule } from './regions/regions.module';
import { AnchorsModule } from './anchors/anchors.module';
import { SketchesModule } from './sketches/sketches.module';
import { VariantsModule } from './variants/variants.module';
import { SearchModule } from './search/search.module';
import { FunnelModule } from './funnel/funnel.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get('DB_USER', 'atlas'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_NAME', 'atlas_dev'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        migrations: [__dirname + '/migrations/*{.ts,.js}'],
        synchronize: false, // Always use migrations
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),

    // Feature modules
    RegionsModule,
    AnchorsModule,
    SketchesModule,
    VariantsModule,
    SearchModule,
    FunnelModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

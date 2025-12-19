import { Module } from '@nestjs/common';
import { RouterModule } from '@nestjs/core';
import { PageController } from './page.controller';
import { PrismaService } from './prisma.service';
import { GitHubService } from './github.service';
import { ApiModule } from './api/api.module';

@Module({
  imports: [
    ApiModule,
    // 给 ApiModule 下所有控制器统一加 /api 前缀
    RouterModule.register([
      {
        path: 'api',
        module: ApiModule,
      },
    ]),
  ],
  controllers: [PageController],
  providers: [PrismaService, GitHubService],
})
export class AppModule {}

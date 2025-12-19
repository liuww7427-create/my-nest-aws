// 允许 Node.js 信任自签名证书（用于 Supabase 连接）
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

import 'reflect-metadata';
import serverlessExpress from '@vendia/serverless-express';
import {
  ExpressAdapter,
  NestExpressApplication,
} from '@nestjs/platform-express';
import express from 'express';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { join } from 'path';
import { APIGatewayProxyEventV2, Callback, Context } from 'aws-lambda';
import { AllExceptionsFilter } from './filters/http-exception.filter';

let cachedServer: any;

async function bootstrapServer() {
  const expressApp = express();
  const nestApp = await NestFactory.create<NestExpressApplication>(
    AppModule,
    new ExpressAdapter(expressApp),
  );

  // API 前缀已在各个 API 控制器上单独设置，这里不需要全局前缀

  // 注意：Lambda 运行时当前工作目录一般是 /var/task
  nestApp.useStaticAssets(join(process.cwd(), 'public'));
  nestApp.setBaseViewsDir(join(process.cwd(), 'views'));
  nestApp.setViewEngine('ejs');

  // 全局异常过滤器
  nestApp.useGlobalFilters(new AllExceptionsFilter());

  await nestApp.init();
  return serverlessExpress({ app: expressApp });
}

export const handler = async (
  event: APIGatewayProxyEventV2,
  context: Context,
  callback: Callback,
) => {
  cachedServer = cachedServer ?? (await bootstrapServer());
  return cachedServer(event, context, callback);
};

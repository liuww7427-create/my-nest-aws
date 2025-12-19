import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    // 判断是否是 API 请求
    const isApiRequest =
      request.path?.startsWith('/api') ||
      request.headers['accept']?.includes('application/json');

    let status: number;
    let message: string;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : (exceptionResponse as any).message || exception.message;
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = exception instanceof Error ? exception.message : '未知错误';
    }

    // API 请求返回 JSON
    if (isApiRequest) {
      response.status(status).json({
        statusCode: status,
        message,
        timestamp: new Date().toISOString(),
        path: request.url,
      });
      return;
    }

    // 页面请求渲染错误页面
    if (status === HttpStatus.NOT_FOUND) {
      response.status(status).render('404');
    } else {
      response.status(status).render('500', {
        message: process.env.NODE_ENV === 'production' ? undefined : message,
      });
    }
  }
}

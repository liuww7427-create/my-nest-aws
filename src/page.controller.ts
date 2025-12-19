import { Controller, Get, Post, Body, Res, Param } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from './prisma.service';
import { GitHubService } from './github.service';

@Controller()
export class PageController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly githubService: GitHubService,
  ) {}

  private async renderHome(res: Response, error?: string, success?: string) {
    const [latest, githubUsers] = await Promise.all([
      this.prisma.formEntry.findMany({
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      this.githubService.getAllUsers(),
    ]);

    return res.render('index', {
      title: 'Nest + Prisma + Supabase',
      latest,
      githubUsers,
      error,
      success,
    });
  }

  @Get()
  async home(@Res() res: Response) {
    return this.renderHome(res);
  }

  // 表单提交：POST /submit
  @Post('submit')
  async submit(
    @Body() body: { name?: string; note?: string },
    @Res() res: Response,
  ) {
    const name = (body.name ?? '').trim();
    const note = (body.note ?? '').trim();

    if (!name) {
      return res.status(400).send('name 不能为空');
    }

    await this.prisma.formEntry.create({
      data: { name, note: note || null },
    });

    return this.renderHome(res, undefined, '提交成功');
  }

  // GitHub Token 提交：POST /github
  @Post('github')
  async addGitHubUser(
    @Body() body: { token?: string },
    @Res() res: Response,
  ) {
    const token = (body.token ?? '').trim();

    if (!token) {
      return this.renderHome(res, 'Token 不能为空');
    }

    try {
      await this.githubService.fetchAndSaveUser(token);
      return this.renderHome(res, undefined, '用户信息获取成功');
    } catch (error) {
      return this.renderHome(res, error instanceof Error ? error.message : '获取用户信息失败');
    }
  }

  // 删除 GitHub 用户：POST /github/:id/delete
  @Post('github/:id/delete')
  async deleteGitHubUser(@Param('id') id: string, @Res() res: Response) {
    try {
      await this.githubService.deleteUser(id);
      return this.renderHome(res, undefined, '删除成功');
    } catch {
      return this.renderHome(res, '删除失败');
    }
  }
}

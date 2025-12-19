import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from './prisma.service';

interface GitHubUserResponse {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string;
  email: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

@Injectable()
export class GitHubService {
  constructor(private readonly prisma: PrismaService) {}

  async fetchAndSaveUser(token: string) {
    const response = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github.v3+json',
        'User-Agent': 'NestJS-App',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new BadRequestException(`GitHub API 错误: ${response.status} - ${error}`);
    }

    const data = (await response.json()) as GitHubUserResponse;

    // upsert: 如果用户已存在则更新，否则创建
    const user = await this.prisma.gitHubUser.upsert({
      where: { githubId: data.id },
      update: {
        login: data.login,
        name: data.name,
        avatarUrl: data.avatar_url,
        email: data.email,
        bio: data.bio,
        publicRepos: data.public_repos,
        followers: data.followers,
        following: data.following,
      },
      create: {
        githubId: data.id,
        login: data.login,
        name: data.name,
        avatarUrl: data.avatar_url,
        email: data.email,
        bio: data.bio,
        publicRepos: data.public_repos,
        followers: data.followers,
        following: data.following,
      },
    });

    return user;
  }

  async getAllUsers() {
    return this.prisma.gitHubUser.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteUser(id: string) {
    return this.prisma.gitHubUser.delete({
      where: { id },
    });
  }
}

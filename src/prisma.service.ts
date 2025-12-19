import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readClient: PrismaClient | null = null;

  constructor() {
    const writeUrl = process.env.DATABASE_URL;
    if (!writeUrl) {
      throw new Error('DATABASE_URL is not set');
    }
    // 创建 pg Pool，配置 SSL 选项
    const pool = new Pool({
      connectionString: writeUrl,
      ssl: {
        rejectUnauthorized: false,
      },
    });
    // PrismaPg 构造函数直接接受 Pool 实例
    const adapter = new PrismaPg(pool);
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();

    // Initialize read replica client if DATABASE_READ_URL is set
    const readUrl = process.env.DATABASE_READ_URL;
    if (readUrl && readUrl !== process.env.DATABASE_URL) {
      const readPool = new Pool({
        connectionString: readUrl,
        ssl: {
          rejectUnauthorized: false,
        },
      });
      const readAdapter = new PrismaPg(readPool);
      this.readClient = new PrismaClient({ adapter: readAdapter });
      await this.readClient.$connect();
      console.log('Read replica connection established');
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    if (this.readClient) {
      await this.readClient.$disconnect();
    }
  }

  /**
   * Get the read-only client for read operations
   * Falls back to the main (write) client if no read replica is configured
   */
  get reader(): PrismaClient {
    return this.readClient ?? this;
  }

  /**
   * Get the write client for write operations
   */
  get writer(): PrismaClient {
    return this;
  }
}

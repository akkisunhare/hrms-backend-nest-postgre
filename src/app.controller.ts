import { Controller, Get, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PrismaService } from './prisma/prisma.service.js';

@ApiTags('Health')
@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get(['api/health', 'health'])
  @ApiOperation({
    summary: 'Health check endpoint to verify backend and database status',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Service is healthy and running.',
  })
  async checkHealth() {
    let databaseStatus = 'connected';
    let dbPingLatencyMs: number | null = null;

    try {
      const start = Date.now();
      await this.prisma.$queryRaw`SELECT 1`;
      dbPingLatencyMs = Date.now() - start;
    } catch {
      databaseStatus = 'disconnected';
    }

    return {
      status: 'ok',
      service: 'Emossy Backend HRMS',
      database: {
        status: databaseStatus,
        latency: dbPingLatencyMs !== null ? `${dbPingLatencyMs}ms` : 'unreachable',
      },
      uptime: `${Math.floor(process.uptime())} seconds`,
      timestamp: new Date().toISOString(),
    };
  }
}


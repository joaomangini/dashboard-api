import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDataPointDto } from './dto/create-datapoint.dto';
import { CreateMetricDto } from './dto/create-metric.dto';

@Injectable()
export class MetricsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateMetricDto) {
    const exists = await this.prisma.metric.findUnique({
      where: { userId_name: { userId, name: dto.name } },
    });
    if (exists) throw new ConflictException('Métrica já existe');
    return this.prisma.metric.create({ data: { ...dto, userId } });
  }

  findAll(userId: string) {
    return this.prisma.metric.findMany({
      where: { userId },
      include: { _count: { select: { dataPoints: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(userId: string, id: string) {
    const metric = await this.prisma.metric.findFirst({ where: { id, userId } });
    if (!metric) throw new NotFoundException('Métrica não encontrada');
    return metric;
  }

  async update(userId: string, id: string, dto: CreateMetricDto) {
    await this.findOne(userId, id);
    return this.prisma.metric.update({ where: { id }, data: dto });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    return this.prisma.metric.delete({ where: { id } });
  }

  // --- DataPoints ---

  async addDataPoint(userId: string, metricId: string, dto: CreateDataPointDto) {
    await this.findOne(userId, metricId);
    return this.prisma.dataPoint.create({
      data: {
        metricId,
        userId,
        value: dto.value,
        timestamp: dto.timestamp ? new Date(dto.timestamp) : new Date(),
      },
    });
  }

  async getSeries(userId: string, metricId: string, from?: string, to?: string) {
    await this.findOne(userId, metricId);
    return this.prisma.dataPoint.findMany({
      where: {
        metricId,
        userId,
        timestamp: {
          ...(from ? { gte: new Date(from) } : {}),
          ...(to ? { lte: new Date(to) } : {}),
        },
      },
      orderBy: { timestamp: 'asc' },
    });
  }

  // GET /dashboard/overview — último valor de cada métrica
  async getOverview(userId: string) {
    const metrics = await this.prisma.metric.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });

    return Promise.all(
      metrics.map(async (m) => {
        const latest = await this.prisma.dataPoint.findFirst({
          where: { metricId: m.id },
          orderBy: { timestamp: 'desc' },
        });
        return {
          id: m.id,
          name: m.name,
          unit: m.unit,
          description: m.description,
          latestValue: latest?.value ?? null,
          latestAt: latest?.timestamp ?? null,
        };
      }),
    );
  }
}

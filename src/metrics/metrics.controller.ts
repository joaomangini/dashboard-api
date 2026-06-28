import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateDataPointDto } from './dto/create-datapoint.dto';
import { CreateMetricDto } from './dto/create-metric.dto';
import { MetricsService } from './metrics.service';

@Controller('metrics')
export class MetricsController {
  constructor(private readonly service: MetricsService) {}

  @Post()
  create(@CurrentUser('id') userId: string, @Body() dto: CreateMetricDto) {
    return this.service.create(userId, dto);
  }

  @Get()
  findAll(@CurrentUser('id') userId: string) {
    return this.service.findAll(userId);
  }

  @Get('overview')
  overview(@CurrentUser('id') userId: string) {
    return this.service.getOverview(userId);
  }

  @Get(':id')
  findOne(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.service.findOne(userId, id);
  }

  @Patch(':id')
  update(@CurrentUser('id') userId: string, @Param('id') id: string, @Body() dto: CreateMetricDto) {
    return this.service.update(userId, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.service.remove(userId, id);
  }

  @Post(':id/datapoints')
  addDataPoint(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: CreateDataPointDto,
  ) {
    return this.service.addDataPoint(userId, id, dto);
  }

  @Get(':id/series')
  getSeries(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.getSeries(userId, id, from, to);
  }
}

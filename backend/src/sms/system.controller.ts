import { Controller, Get, Post, Put, Body } from '@nestjs/common';
import { SmsService } from './sms.service';
import { FilePersistenceService, SchedulerConfig } from '../persistence/file-persistence.service';

@Controller()
export class SystemController {
    constructor(
        private readonly smsService: SmsService,
        private readonly persistence: FilePersistenceService
    ) { }

    @Post('control/start')
    start() {
        this.smsService.start();
        return { status: 'running' };
    }

    @Post('control/stop')
    stop() {
        this.smsService.stop();
        return { status: 'stopped' };
    }

    @Get('control/status')
    status() {
        return {
            running: this.smsService.isRunning(),
            metrics: this.smsService.getMetrics()
        };
    }

    @Get('metrics')
    metrics() {
        // Extended metrics
        return this.smsService.getMetrics();
    }

    @Get('config')
    getConfig() {
        return this.persistence.getConfig();
    }

    @Put('config')
    async updateConfig(@Body() config: Partial<SchedulerConfig>) {
        await this.persistence.updateConfig(config);
        return this.persistence.getConfig();
    }
}

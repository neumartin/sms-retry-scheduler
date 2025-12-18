import { Controller, Get, Post, Body, Param, Query, NotFoundException } from '@nestjs/common';
import { SmsService } from './sms.service';
import { CreateMessageDto, BulkCreateMessageDto } from './dto/create-message.dto';
import { MessageStatus } from './models/message.model';

@Controller('messages')
export class MessagesController {
    constructor(private readonly smsService: SmsService) { }

    @Post()
    async create(@Body() createMessageDto: CreateMessageDto) {
        await this.smsService.newMessage({ content: createMessageDto.content });
        return { success: true };
    }

    @Post('bulk')
    async createBulk(@Body() bulkDto: BulkCreateMessageDto) {
        const promises = [];
        for (let i = 0; i < bulkDto.count; i++) {
            promises.push(this.smsService.newMessage({ content: bulkDto.content }));
        }
        await Promise.all(promises);
        return { success: true, count: bulkDto.count };
    }

    @Get()
    async findAll(@Query('status') status?: MessageStatus) {
        return this.smsService.getAll(status);
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        const msg = await this.smsService.getOne(id);
        if (!msg) throw new NotFoundException('Message not found');
        return msg;
    }
}

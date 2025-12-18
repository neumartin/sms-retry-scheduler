import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { SmsService } from '../sms/sms.service';
import { Injectable, OnModuleInit } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' } })
@Injectable()
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect, OnModuleInit {
    @WebSocketServer()
    server: Server;

    constructor(private readonly smsService: SmsService) { }

    onModuleInit() {
        this.smsService.events$.subscribe((msg) => {
            this.server.emit('messageUpdate', msg);
        });
    }

    handleConnection(client: any) {
        console.log('Client connected');
    }

    handleDisconnect(client: any) {
        console.log('Client disconnected');
    }
}

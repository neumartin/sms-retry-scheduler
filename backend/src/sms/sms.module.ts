import { Module } from '@nestjs/common';
import { SmsService } from './sms.service';
import { PersistenceModule } from '../persistence/persistence.module';

import { MessagesController } from './messages.controller';
import { SystemController } from './system.controller';
import { EventsGateway } from '../events/events.gateway';

@Module({
  imports: [PersistenceModule],
  controllers: [MessagesController, SystemController],
  providers: [SmsService, EventsGateway],
  exports: [SmsService],
})
export class SmsModule { }

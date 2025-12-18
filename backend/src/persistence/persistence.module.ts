import { Module } from '@nestjs/common';
import { FilePersistenceService } from './file-persistence.service';

@Module({
    providers: [FilePersistenceService],
    exports: [FilePersistenceService],
})
export class PersistenceModule { }

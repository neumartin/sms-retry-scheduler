import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { PersistedMessage, MessageStatus } from '../sms/models/message.model';

export interface SchedulerConfig {
    incomingPath: string;
    successPath: string;
    failedPath: string;
}

@Injectable()
export class FilePersistenceService implements OnModuleInit {
    private config: SchedulerConfig = {
        incomingPath: './data/incoming',
        successPath: './data/success',
        failedPath: './data/failed',
    };

    async onModuleInit() {
        await this.ensureDirectories();
    }

    async updateConfig(newConfig: Partial<SchedulerConfig>) {
        this.config = { ...this.config, ...newConfig };
        await this.ensureDirectories();
    }

    getConfig(): SchedulerConfig {
        return this.config;
    }

    private async ensureDirectories() {
        await fs.mkdir(this.config.incomingPath, { recursive: true });
        await fs.mkdir(this.config.successPath, { recursive: true });
        await fs.mkdir(this.config.failedPath, { recursive: true });
    }

    async saveMessage(message: PersistedMessage): Promise<void> {
        // Determine path based on status
        let dir = this.config.incomingPath;
        if (message.status === MessageStatus.SUCCESS) {
            dir = this.config.successPath;
        } else if (message.status === MessageStatus.FAILED_MAX_RETRIES) {
            dir = this.config.failedPath;
        }

        // In a real system, we might move files between directories. 
        // Here we might just write to the specific directory and delete from others if needed, 
        // or just keep a single source of truth? 
        // Requirement: "Storage paths ... Incoming ... Successfully sent ... Failed".
        // This implies moving files.

        const filePath = path.join(dir, `${message.id}.json`);
        await fs.writeFile(filePath, JSON.stringify(message, null, 2));

        // Cleanup from other directories if status changed
        // This is a naive implementation; optimized would track previous status/location
        if (dir !== this.config.incomingPath) await this.tryDelete(this.config.incomingPath, message.id);
        if (dir !== this.config.successPath) await this.tryDelete(this.config.successPath, message.id);
        if (dir !== this.config.failedPath) await this.tryDelete(this.config.failedPath, message.id);
    }

    private async tryDelete(dir: string, id: string) {
        try {
            await fs.unlink(path.join(dir, `${id}.json`));
        } catch (e) {
            // Ignore if not found
        }
    }

    async getAllMessages(): Promise<PersistedMessage[]> {
        const messages: PersistedMessage[] = [];
        const dirs = [this.config.incomingPath, this.config.successPath, this.config.failedPath];

        for (const dir of dirs) {
            try {
                const files = await fs.readdir(dir);
                for (const file of files) {
                    if (file.endsWith('.json')) {
                        const content = await fs.readFile(path.join(dir, file), 'utf-8');
                        try {
                            messages.push(JSON.parse(content));
                        } catch (e) {
                            console.error(`Failed to parse ${file}:`, e);
                        }
                    }
                }
            } catch (e) {
                console.error(`Failed to read dir ${dir}:`, e);
            }
        }
        return messages;
    }

    async getMessage(id: string): Promise<PersistedMessage | null> {
        // Search in all dirs
        const dirs = [this.config.incomingPath, this.config.successPath, this.config.failedPath];
        for (const dir of dirs) {
            try {
                const content = await fs.readFile(path.join(dir, `${id}.json`), 'utf-8');
                return JSON.parse(content);
            } catch (e) {
                // Continue
            }
        }
        return null;
    }
}

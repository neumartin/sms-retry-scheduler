import { Message } from './models/message.model';

export class MessageSender {
    // Provided interface
    static send(message: Message): boolean {
        // Simulation: 80% success rate
        const success = Math.random() > 0.2;
        console.log(`[Sender] Sending message ${message.id}: ${success ? 'SUCCESS' : 'FAILED'}`);
        return success;
    }
}

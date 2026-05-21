import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma.service';
import { ChatMessageDto } from './dto/support-chat.dto';
export declare class SupportService {
    private readonly config;
    private readonly prisma;
    constructor(config: ConfigService, prisma: PrismaService);
    chat(messages: ChatMessageDto[], isAuthenticated?: boolean): Promise<{
        reply: string;
    }>;
    private requestChat;
    private extractReply;
    private normalizeReply;
    private getSiteUrl;
    private buildSystemPrompt;
}

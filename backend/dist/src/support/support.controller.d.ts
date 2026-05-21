import { SupportChatDto } from './dto/support-chat.dto';
import { SupportService } from './support.service';
export declare class SupportController {
    private readonly supportService;
    constructor(supportService: SupportService);
    chat(dto: SupportChatDto): Promise<{
        reply: string;
    }>;
}

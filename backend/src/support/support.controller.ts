import { Body, Controller, Post } from '@nestjs/common';
import { SupportChatDto } from './dto/support-chat.dto';
import { SupportService } from './support.service';

/** Публичный чат поддержки на главной (OpenRouter через backend). */
@Controller('support')
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Post('chat')
  chat(@Body() dto: SupportChatDto) {
    return this.supportService.chat(dto.messages, dto.isAuthenticated === true);
  }
}

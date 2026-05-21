export declare class ChatMessageDto {
    role: 'user' | 'assistant';
    content: string;
}
export declare class SupportChatDto {
    messages: ChatMessageDto[];
    isAuthenticated?: boolean;
}

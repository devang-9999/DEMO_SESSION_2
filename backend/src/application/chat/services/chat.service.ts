import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Message } from 'src/domain/chat/message.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
  ) {}

  async saveMessage(
    roomId: string,
    senderId: string,
    receiverId: string,
    text: string,
  ) {
    const message = this.messageRepository.create({
      roomId,
      senderId,
      receiverId,
      message: text,
    });

    return await this.messageRepository.save(message);
  }

  async getMessages(roomId: string) {
    return this.messageRepository.find({
      where: { roomId },
      order: {
        createdAt: 'ASC',
      },
    });
  }
}

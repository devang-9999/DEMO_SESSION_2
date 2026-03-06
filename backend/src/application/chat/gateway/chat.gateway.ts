/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import * as jwt from 'jsonwebtoken';
import { User } from 'src/domain/auth/entities/auth.entity';
import { Message } from 'src/domain/chat/message.entity';

@WebSocketGateway({
  cors: {
    origin: 'http://localhost:3000',
  },
})
export class MessageGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
  ) {}

  @WebSocketServer()
  server: Server;

  /* ================= SOCKET CONNECT ================= */

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;

      if (!token) {
        client.disconnect();
        return;
      }

      const decoded: any = jwt.verify(token, process.env.JWT_SECRET as string);

      const userId = decoded.userId;

      client.data.userId = userId;

      await client.join(userId);

      await this.userRepository.update({ id: userId }, { isOnline: true });

      this.server.emit('userOnline', { userId });

      console.log('User connected:', userId);
    } catch {
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId = client.data.userId;

    if (!userId) return;

    const sockets = await this.server.in(userId).fetchSockets();

    if (sockets.length === 0) {
      await this.userRepository.update({ id: userId }, { isOnline: false });

      this.server.emit('userOffline', { userId });

      console.log(`User ${userId} offline`);
    }
  }

  @SubscribeMessage('joinRoom')
  async joinRoom(
    @MessageBody() roomId: string,
    @ConnectedSocket() client: Socket,
  ) {
    await client.join(roomId);

    console.log(`Socket ${client.id} joined room ${roomId}`);
  }

  @SubscribeMessage('leaveRoom')
  async leaveRoom(
    @MessageBody() roomId: string,
    @ConnectedSocket() client: Socket,
  ) {
    await client.leave(roomId);

    console.log(`Socket ${client.id} left room ${roomId}`);
  }

  @SubscribeMessage('typing')
  handleTyping(@MessageBody() data: any, @ConnectedSocket() client: Socket) {
    const { roomId } = data;
    const userId = client.data.userId;

    client.to(roomId).emit('userTyping', { userId });
  }

  @SubscribeMessage('fetchMessages')
  async fetchMessages(
    @MessageBody() roomId: string,
    @ConnectedSocket() client: Socket,
  ) {
    const messages = await this.messageRepository.find({
      where: { roomId },
      order: { createdAt: 'ASC' },
    });

    client.emit('getMessages', messages);
  }

  @SubscribeMessage('sendMessage')
  async sendMessage(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId, text, receiverId } = data;

    const senderId = client.data.userId;

    if (!roomId || !senderId || !receiverId) return;

    const message = await this.messageRepository.save({
      roomId,
      senderId,
      receiverId,
      message: text,
    });

    this.server.to(roomId).emit('newMessage', message);
  }
}

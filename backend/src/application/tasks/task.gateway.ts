import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class TasksGateway {
  @WebSocketServer()
  server: Server;

  taskCreated(task) {
    this.server.emit('taskCreated', task);
  }

  taskUpdated(task) {
    this.server.emit('taskUpdated', task);
  }
}

import { Server } from 'socket.io';
import { handleSocketEvents } from '../service/SocketService.js';

export const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST']
    }
  });

  handleSocketEvents(io);
  return io;
};
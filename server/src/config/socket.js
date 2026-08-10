import { Server } from 'socket.io';
import { handleSocketEvents } from '../service/SocketService.js';

export const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      // Allow localhost, 127.0.0.1, and any tunnel environment URL
      origin: [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        process.env.CLIENT_URL
      ].filter(Boolean),
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  handleSocketEvents(io);
  return io;
};
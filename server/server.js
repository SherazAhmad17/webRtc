import http from 'http';
import dotenv from 'dotenv';
import app from './app.js';
import { initializeSocket } from './src/config/socket.js';

dotenv.config();

const server = http.createServer(app);

// Initialize Socket.io service
initializeSocket(server);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
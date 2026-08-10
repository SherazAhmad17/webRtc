import express from 'express';
import cors from 'cors';
import roomRoutes from './src/routes/room.route.js';

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/rooms', roomRoutes);

export default app;
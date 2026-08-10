import express from 'express';
import cors from 'cors';
import roomRoutes from './src/routes/room.route.js';

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// Routes
app.use('/api/rooms', roomRoutes);

export default app;
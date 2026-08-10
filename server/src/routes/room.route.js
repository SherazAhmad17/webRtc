import { Router } from 'express';
import { getRoomStatus } from '../controllers/roomController.js';

const router = Router();

// Endpoint to check room status
router.get('/status/:roomId', getRoomStatus);

export default router;
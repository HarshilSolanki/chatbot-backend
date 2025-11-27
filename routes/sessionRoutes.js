import express from 'express';
import {
  createOrGetSession,
  getChatSessions,
  getSessionMessages,
  sendAdminMessage,
  toggleAI,
  markMessagesAsRead,
} from '../controllers/sessionController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.post('/', createOrGetSession);
router.get('/', authenticateToken, getChatSessions);
// Public endpoint for customers to get their own messages
router.get('/:sessionId/messages', getSessionMessages);
// Admin-only endpoints
router.post('/:sessionId/message', authenticateToken, sendAdminMessage);
router.patch('/:sessionId/ai', authenticateToken, toggleAI);
router.patch('/:sessionId/read', authenticateToken, markMessagesAsRead);

export default router;


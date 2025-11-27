import ChatSession from '../models/ChatSession.js';
import Message from '../models/Message.js';
import logger from '../config/logger.js';

export const createOrGetSession = async (req, res) => {
  try {
    const { sessionId } = req.body;
    const ip = req.ip || req.connection.remoteAddress;
    const deviceInfo = req.body.deviceInfo || {};

    let session;

    if (sessionId) {
      session = await ChatSession.findOne({ where: { sessionId } });
    }

    if (!session) {
      const newSessionId = sessionId || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      session = await ChatSession.create({
        sessionId: newSessionId,
        ip,
        deviceInfo,
      });
      logger.info('New chat session created', { sessionId: session.sessionId });
    }

    res.json({
      sessionId: session.sessionId,
      id: session.id,
      aiEnabled: session.aiEnabled,
    });
  } catch (error) {
    logger.error('Error creating/getting session', { error: error.message });
    res.status(500).json({ error: 'Failed to create session' });
  }
};

export const getChatSessions = async (req, res) => {
  try {
    const sessions = await ChatSession.findAll({
      order: [['updatedAt', 'DESC']],
    });

    // Get unread counts and last messages
    const sessionsWithStats = await Promise.all(
      sessions.map(async (session) => {
        const unreadCount = await Message.count({
          where: {
            chatSessionId: session.id,
            sender: 'user',
            isRead: false,
          },
        });

        const lastMessage = await Message.findOne({
          where: { chatSessionId: session.id },
          order: [['createdAt', 'DESC']],
        });

        return {
          id: session.id,
          sessionId: session.sessionId,
          ip: session.ip,
          deviceInfo: session.deviceInfo,
          aiEnabled: session.aiEnabled,
          unreadCount,
          lastMessage: lastMessage
            ? {
                content: lastMessage.content,
                sender: lastMessage.sender,
                createdAt: lastMessage.createdAt,
              }
            : null,
          createdAt: session.createdAt,
          updatedAt: session.updatedAt,
        };
      })
    );

    res.json(sessionsWithStats);
  } catch (error) {
    logger.error('Error fetching chat sessions', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
};

export const getSessionMessages = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await ChatSession.findOne({ where: { sessionId } });
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const messages = await Message.findAll({
      where: { chatSessionId: session.id },
      order: [['createdAt', 'ASC']],
    });

    res.json(messages);
  } catch (error) {
    logger.error('Error fetching messages', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

export const sendAdminMessage = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { content } = req.body;

    const session = await ChatSession.findOne({ where: { sessionId } });
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const message = await Message.create({
      chatSessionId: session.id,
      sender: 'admin',
      content,
      isRead: false,
    });

    // Emit to socket
    req.io.to(sessionId).emit('server:message', {
      sessionId,
      sender: 'admin',
      content,
      timestamp: message.createdAt,
      id: message.id,
    });

    res.json(message);
  } catch (error) {
    logger.error('Error sending admin message', { error: error.message });
    res.status(500).json({ error: 'Failed to send message' });
  }
};

export const toggleAI = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { aiEnabled } = req.body;

    const session = await ChatSession.findOne({ where: { sessionId } });
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    session.aiEnabled = aiEnabled;
    await session.save();

    res.json({ aiEnabled: session.aiEnabled });
  } catch (error) {
    logger.error('Error toggling AI', { error: error.message });
    res.status(500).json({ error: 'Failed to toggle AI' });
  }
};

export const markMessagesAsRead = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await ChatSession.findOne({ where: { sessionId } });
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    await Message.update(
      { isRead: true },
      {
        where: {
          chatSessionId: session.id,
          sender: 'user',
          isRead: false,
        },
      }
    );

    res.json({ success: true });
  } catch (error) {
    logger.error('Error marking messages as read', { error: error.message });
    res.status(500).json({ error: 'Failed to mark messages as read' });
  }
};


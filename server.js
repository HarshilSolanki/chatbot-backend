import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import sequelize from './config/database.js';
import logger from './config/logger.js';
import ChatSession from './models/ChatSession.js';
import Message from './models/Message.js';
import { generateAIReply } from './services/aiService.js';
import sessionRoutes from './routes/sessionRoutes.js';
import authRoutes from './routes/authRoutes.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);

// Socket.IO setup
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Make io available to routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/session', sessionRoutes);
app.use('/api/admin', authRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  logger.info('Client connected', { socketId: socket.id });

  socket.on('user:join', async (data) => {
    try {
      const { sessionId, meta } = data;
      
      // If it's an admin, only join admin-room, not the session room
      // This prevents admins from receiving their own messages
      if (meta?.isAdmin) {
        socket.join('admin-room');
        logger.info('Admin joined admin room', { socketId: socket.id });
      } else {
        // Regular users join their session room and admin room
        socket.join(sessionId);
        socket.join('admin-room');
        logger.info('User joined session', { sessionId, socketId: socket.id });
      }
    } catch (error) {
      logger.error('Error in user:join', { error: error.message });
    }
  });

  socket.on('user:message', async (data) => {
    try {
      const { sessionId, content } = data;

      if (!sessionId || !content) {
        socket.emit('server:error', { message: 'sessionId and content required' });
        return;
      }

      const session = await ChatSession.findOne({ where: { sessionId } });
      if (!session) {
        socket.emit('server:error', { message: 'Session not found' });
        return;
      }

      // Save user message
      const userMessage = await Message.create({
        chatSessionId: session.id,
        sender: 'user',
        content,
        isRead: false,
      });

      // Emit to admin
      io.to('admin-room').emit('server:message', {
        sessionId,
        sender: 'user',
        content,
        timestamp: userMessage.createdAt,
        id: userMessage.id,
      });

      // Emit back to user for confirmation
      socket.emit('server:message', {
        sessionId,
        sender: 'user',
        content,
        timestamp: userMessage.createdAt,
        id: userMessage.id,
      });

      logger.info('User message received', { sessionId, messageId: userMessage.id });

      // If AI is enabled, generate and send AI reply
      if (session.aiEnabled) {
        const aiMessage = await generateAIReply(session.id, content);
        if (aiMessage) {
          io.to(sessionId).emit('server:message', {
            sessionId,
            sender: 'ai',
            content: aiMessage.content,
            timestamp: aiMessage.createdAt,
            id: aiMessage.id,
          });

          // Also notify admin
          io.to('admin-room').emit('server:message', {
            sessionId,
            sender: 'ai',
            content: aiMessage.content,
            timestamp: aiMessage.createdAt,
            id: aiMessage.id,
          });
        }
      }
    } catch (error) {
      logger.error('Error in user:message', { error: error.message });
      socket.emit('server:error', { message: 'Failed to process message' });
    }
  });

  socket.on('user:typing', (data) => {
    const { sessionId } = data;
    socket.to('admin-room').emit('server:typing', { sessionId, sender: 'user' });
  });

  socket.on('admin:typing', (data) => {
    const { sessionId } = data;
    io.to(sessionId).emit('server:typing', { sessionId, sender: 'admin' });
  });

  socket.on('disconnect', () => {
    logger.info('Client disconnected', { socketId: socket.id });
  });
});

// Database connection and server start
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established');

    // Sync models (in development, use migrations in production)
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: false });
      logger.info('Database models synced');
    }

    httpServer.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Unable to start server', { error: error.message });
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await sequelize.close();
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});


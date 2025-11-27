import OpenAI from 'openai';
import logger from '../config/logger.js';
import Message from '../models/Message.js';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const generateAIReply = async (sessionId, latestUserMessage) => {
  if (!process.env.OPENAI_API_KEY) {
    logger.warn('OpenAI API key not configured');
    return null;
  }

  try {
    // Get recent conversation context (last 10 messages)
    const recentMessages = await Message.findAll({
      where: { chatSessionId: sessionId },
      order: [['createdAt', 'DESC']],
      limit: 10,
    });

    // Reverse to get chronological order
    const conversationHistory = recentMessages.reverse().map((msg) => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.content,
    }));

    // Add system message
    const messages = [
      {
        role: 'system',
        content:
          'You are a helpful customer support assistant. Be friendly, concise, and professional.',
      },
      ...conversationHistory,
    ];

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages,
      temperature: 0.7,
      max_tokens: 200,
    });

    const aiResponse = completion.choices[0]?.message?.content?.trim();

    if (aiResponse) {
      // Save AI response to database
      const aiMessage = await Message.create({
        chatSessionId: sessionId,
        sender: 'ai',
        content: aiResponse,
        isRead: false,
      });

      logger.info('AI reply generated', { sessionId, messageId: aiMessage.id });
      return aiMessage;
    }

    return null;
  } catch (error) {
    logger.error('Error generating AI reply', { error: error.message, sessionId });
    return null;
  }
};


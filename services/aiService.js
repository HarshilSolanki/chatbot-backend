import OpenAI from 'openai';
import logger from '../config/logger.js';
import Message from '../models/Message.js';

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});

export const generateAIReply = async (sessionId, latestUserMessage) => {
  if (!process.env.GROQ_API_KEY) {
    logger.warn('Groq API key not configured');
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

    const completion = await groq.chat.completions.create({
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      messages,
      temperature: 1,
      max_tokens: 1024,
      top_p: 1,
      stream: false,
      stop: null,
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


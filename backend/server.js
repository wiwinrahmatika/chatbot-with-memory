import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// In-memory storage for conversation history per session
const conversationMemory = new Map();
const MAX_HISTORY_MESSAGES = 10; // Keep last 10 exchanges (20 messages total)

app.post('/api/chat', async (req, res) => {
  try {
    const { message, sessionId = 'default' } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get or create chat session for this session
    if (!conversationMemory.has(sessionId)) {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      conversationMemory.set(sessionId, {
        model,
        history: [],
        messageCount: 0
      });
    }

    const session = conversationMemory.get(sessionId);

    // Add user message to history
    session.history.push({
      role: 'user',
      parts: [{ text: message }]
    });

    // Limit history to save tokens - keep only last MAX_HISTORY_MESSAGES exchanges
    if (session.history.length > MAX_HISTORY_MESSAGES * 2) {
      session.history = session.history.slice(-MAX_HISTORY_MESSAGES * 2);
      console.log(`Trimmed history for session ${sessionId} to ${session.history.length} messages`);
    }

    // Create new chat with limited history
    const chat = session.model.startChat({
      history: session.history.slice(0, -1), // All history except the last user message
      generationConfig: {
        maxOutputTokens: 2048,
        temperature: 0.7,
      },
    });

    // Send message to Gemini
    const result = await chat.sendMessage(message);
    const response = await result.response;

    // Check if response has text
    if (!response || !response.text) {
      throw new Error('Empty response from Gemini');
    }

    const assistantMessage = response.text();

    // Check if message is empty
    if (!assistantMessage || assistantMessage.trim() === '') {
      throw new Error('Gemini returned empty message');
    }

    // Add assistant response to history
    session.history.push({
      role: 'model',
      parts: [{ text: assistantMessage }]
    });

    session.messageCount += 2; // User + Assistant message

    res.json({
      reply: assistantMessage,
      sessionId,
      historyLength: session.messageCount,
      historySize: session.history.length
    });

  } catch (error) {
    console.error('Chat error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    res.status(500).json({
      error: 'Failed to process chat',
      details: error.message,
      type: error.name
    });
  }
});

// Clear conversation history for a session
app.post('/api/chat/clear', (req, res) => {
  const { sessionId = 'default' } = req.body;
  const hadSession = conversationMemory.has(sessionId);
  const sessionData = conversationMemory.get(sessionId);

  conversationMemory.delete(sessionId);

  console.log(`Cleared session ${sessionId}:`, {
    existed: hadSession,
    messagesCleared: sessionData ? sessionData.history.length : 0
  });

  res.json({
    message: 'Conversation cleared',
    sessionId,
    cleared: hadSession,
    messagesCleared: sessionData ? sessionData.history.length : 0
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', sessions: conversationMemory.size });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Chatbot backend running on http://0.0.0.0:${port}`);
});

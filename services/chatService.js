const Conversation = require('../models/Conversation');
const { v4: uuidv4 } = require('uuid');
const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config(); // Load environment variables

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

if (!OPENROUTER_API_KEY) {
  console.error('❌ Missing OPENROUTER_API_KEY in .env file');
}
class ChatService {
  static async sendMessage(sessionId, prompt) {
    const sid = sessionId || uuidv4();

    // Find or create a conversation
    let convo = await Conversation.findOne({ sessionId: sid });
    if (!convo) {
      convo = await Conversation.create({ sessionId: sid, messages: [] });
    }

    // Save user message
    convo.messages.push({ role: 'user', text: prompt });
    await convo.save();

    // OpenRouter API call
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openai/gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
      },
      {
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://yourappdomain.com',
          'X-Title': 'MERN AI Chatbot',
        },
        timeout: 60000,
      }
    );

    const aiText =
      response.data?.choices?.[0]?.message?.content ||
      response.data?.output ||
      'No response from model.';

    // Save AI response
    convo.messages.push({ role: 'ai', text: aiText });
    await convo.save();

    return { sessionId: sid, message: aiText };
  }

  static async getChatHistory(sessionId) {
    const convo = await Conversation.findOne({ sessionId });
    if (!convo) throw new Error('Conversation not found');
    return convo;
  }

  static async getAllSessions() {
    return await Conversation.find(
      {},
      { sessionId: 1, title: 1, createdAt: 1 }
    ).sort({ createdAt: -1 });
  }
}

module.exports = ChatService;

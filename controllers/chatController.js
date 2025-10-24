const ChatService = require('../services/chatService');
const Conversation = require('../models/Conversation'); // make sure path is correct

const sendMessage = async (req, res) => {
  try {
    const { sessionId, prompt } = req.body;
    const result = await ChatService.sendMessage(sessionId, prompt);
    res.json(result);
  } catch (error) {
    console.error('Error in sendMessage:', error);
    const status = error.message === 'Conversation not found' ? 404 : 500;
    res.status(status).json({
      error: error.message || 'Internal server error',
      details: error.response?.data || error.message,
    });
  }
};

const getChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const history = await ChatService.getChatHistory(sessionId);
    res.json(history);
  } catch (error) {
    console.error('Error in getChatHistory:', error);
    const status = error.message === 'Conversation not found' ? 404 : 500;
    res.status(status).json({ error: error.message || 'Server error' });
  }
};



const getAllSessions = async (req, res) => {
  try {
    const sessions = await Conversation.find({}, 'sessionId title createdAt messages')
      .sort({ createdAt: -1 });

    const formatted = sessions.map((s) => ({
      id: s.sessionId, // frontend expects this field
      title:
        s.title ||
        s.messages.find((m) => m.role === 'user')?.text?.slice(0, 40) ||
        'Untitled Chat',
      createdAt: s.createdAt,
      messages: s.messages,
    }));

    res.json(formatted);
  } catch (err) {
    console.error('Error in getAllSessions:', err);
    res.status(500).json({ error: 'Server error' });
  }
};



const deleteChat = async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Find and delete the conversation by sessionId
    const deletedConversation = await Conversation.findOneAndDelete({ sessionId });

    if (!deletedConversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    res.json({ message: 'Conversation deleted successfully', conversation: deletedConversation });
  } catch (error) {
    console.error('Error in deleteChat:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  sendMessage,
  getChatHistory,
  getAllSessions,
deleteChat,
};

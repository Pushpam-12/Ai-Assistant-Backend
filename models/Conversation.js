const mongoose = require('mongoose');
const MessageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user','ai'], required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const ConversationSchema = new mongoose.Schema({
  title: { type: String },
  sessionId: { type: String, required: true, unique: true },
  messages: [MessageSchema],
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Conversation', ConversationSchema);

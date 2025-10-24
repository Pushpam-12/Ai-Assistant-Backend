const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

// POST /api/chat/send
router.post('/send', chatController.sendMessage);

// GET /api/chat/history/:sessionId
router.get('/history/:sessionId', chatController.getChatHistory);

// GET /api/chat/sessions
router.get('/sessions', chatController.getAllSessions);

// DELETE /api/chat/delete/:sessionId
router.delete('/session/:sessionId', chatController.deleteChat);

module.exports = router;

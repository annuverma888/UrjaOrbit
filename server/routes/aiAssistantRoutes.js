const express = require('express');
const router = express.Router();
const optionalAuth = require('../middleware/optionalAuth');
const aiRateLimiter = require('../middleware/aiRateLimiter');
const {
  chatWithAssistant,
  getAssistantStatus,
  getConversationHistory,
} = require('../controllers/aiAssistantController');

/**
 * @route   POST /api/assistant/chat
 * @desc    Ask a question to the UrjaOrbit AI Assistant (Voice or Text)
 * @access  Public / Optional Authenticated (personalizes when logged in)
 */
router.post('/chat', optionalAuth, aiRateLimiter, chatWithAssistant);

/**
 * @route   GET /api/assistant/status
 * @desc    Get AI Assistant configuration status and user context
 * @access  Public / Optional Authenticated
 */
router.get('/status', optionalAuth, getAssistantStatus);

/**
 * @route   GET /api/assistant/conversation/:id
 * @desc    Inspect conversation (strictly authorized by server-verified user ID)
 * @access  Authenticated only
 */
router.get('/conversation/:id', optionalAuth, getConversationHistory);

/**
 * @route   GET /api/assistant/history
 * @desc    Get user conversation history (strictly authorized by server-verified user ID)
 * @access  Authenticated only
 */
router.get('/history', optionalAuth, getConversationHistory);

module.exports = router;

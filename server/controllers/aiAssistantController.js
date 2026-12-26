const aiAssistantService = require('../services/aiAssistantService');

/**
 * Handle incoming chat questions to the UrjaOrbit AI Assistant
 * Supports both unauthenticated public visitors and authenticated users (Technicians, EPCs, Admins)
 */
const chatWithAssistant = async (req, res) => {
  // Prevent caching of private or sensitive conversational data
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');

  try {
    const { message, history, language = 'en', userId, sessionKey } = req.body;

    // 1. Identity & Session Authorization Verification:
    // Reject any attempt by unauthenticated callers to claim an authenticated user identity
    if (userId) {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED_USER_ID',
          message: 'Unauthenticated requests cannot claim an authenticated user identity.',
        });
      }
      if (String(req.user._id) !== String(userId)) {
        return res.status(403).json({
          success: false,
          code: 'FORBIDDEN_USER_ID',
          message: 'You cannot perform assistant operations on behalf of another user.',
        });
      }
    }

    // Reject any request attempting to bind to another user's namespaced session
    if (sessionKey && typeof sessionKey === 'string' && sessionKey.startsWith('user_')) {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED_SESSION',
          message: 'Authenticated session requires a valid authorization token.',
        });
      }
      if (sessionKey !== `user_${req.user._id}`) {
        return res.status(403).json({
          success: false,
          code: 'FORBIDDEN_SESSION',
          message: 'Access to another user session is forbidden.',
        });
      }
    }

    // 2. Validate message payload
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_INPUT',
        message: 'A non-empty message string is required.',
      });
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length > 500) {
      return res.status(400).json({
        success: false,
        code: 'MESSAGE_TOO_LONG',
        message: 'Message exceeds maximum length of 500 characters.',
      });
    }

    // 3. Prepare user context strictly from server-verified req.user (never trust client claims)
    let userContext = null;
    if (req.user) {
      userContext = {
        id: req.user._id,
        name: req.user.name,
        role: req.user.role,
        email: req.user.email,
      };
    }

    // 4. Call service to generate response
    const result = await aiAssistantService.generateResponse({
      message: trimmedMessage,
      history: Array.isArray(history) ? history : [],
      language: language === 'hi' ? 'hi' : 'en',
      userContext,
    });

    if (!result.success) {
      // Return appropriate HTTP status codes based on error type
      if (result.code === 'AI_CONFIG_MISSING') {
        return res.status(503).json({
          success: false,
          code: result.code,
          message: result.message,
        });
      }

      if (result.code === 'AI_PROVIDER_QUOTA_EXCEEDED') {
        return res.status(402).json({
          success: false,
          code: result.code,
          message: result.message,
        });
      }

      if (result.code === 'AI_PROVIDER_RATE_LIMIT') {
        return res.status(429).json({
          success: false,
          code: result.code,
          message: result.message,
        });
      }

      return res.status(502).json({
        success: false,
        code: result.code || 'AI_SERVICE_UNAVAILABLE',
        message: result.message || 'AI service temporarily unavailable.',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        reply: result.reply,
        role: userContext?.role || 'public',
        isPersonalized: !!userContext,
      },
    });
  } catch (error) {
    console.error('[AI Assistant Controller Error]:', error.message || error);
    return res.status(500).json({
      success: false,
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred while processing your request.',
    });
  }
};

/**
 * Health and status check for AI Assistant service
 */
const getAssistantStatus = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');

  const isConfigured = aiAssistantService.isConfigured();

  return res.status(200).json({
    success: true,
    data: {
      isConfigured,
      activeProvider: aiAssistantService.getActiveProvider(),
      name: 'UrjaOrbit AI Assistant',
      supportedLanguages: ['en', 'hi'],
      capabilities: {
        voiceInput: true,
        voiceOutput: true,
        textChat: true,
        rolePersonalization: true,
      },
      userContext: req.user
        ? {
            role: req.user.role,
            name: req.user.name,
          }
        : {
            role: 'public',
          },
    },
  });
};

/**
 * Conversation Ownership & History Authorization Guard
 * Enforces server-side authorization: rejects unauthorized or cross-user history access without leaking content
 */
const getConversationHistory = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');

  // Must be authenticated to access conversation history
  if (!req.user) {
    return res.status(401).json({
      success: false,
      code: 'UNAUTHORIZED',
      message: 'Authentication required to access conversation history.',
    });
  }

  const requestedConversationId = req.params?.id;
  const requestedUserId = req.query?.userId;
  const authenticatedUserId = String(req.user._id);

  // If requesting a specific conversation or user ID, verify server-authenticated ownership
  if (requestedConversationId) {
    if (
      requestedConversationId.startsWith('user_') &&
      requestedConversationId !== `user_${authenticatedUserId}`
    ) {
      return res.status(403).json({
        success: false,
        code: 'FORBIDDEN',
        message: 'Access denied: You cannot view another user conversation.',
      });
    }
    if (
      requestedConversationId.length === 24 &&
      requestedConversationId !== authenticatedUserId
    ) {
      return res.status(403).json({
        success: false,
        code: 'FORBIDDEN',
        message: 'Access denied: You cannot view another user conversation.',
      });
    }
  }

  if (requestedUserId && String(requestedUserId) !== authenticatedUserId) {
    return res.status(403).json({
      success: false,
      code: 'FORBIDDEN',
      message: 'Access denied: You cannot query another user conversation history.',
    });
  }

  // Conversation belongs to the authenticated user
  return res.status(200).json({
    success: true,
    data: {
      messages: [],
      owner: authenticatedUserId,
    },
  });
};

module.exports = {
  chatWithAssistant,
  getAssistantStatus,
  getConversationHistory,
};

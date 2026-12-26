import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  RotateCcw,
  X,
  Sparkles,
  Bot,
  User,
  AlertCircle,
  Loader2,
  Square,
  ArrowUpRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { assistantAPI } from '../../services/api';
import useSpeechRecognition from '../../hooks/useSpeechRecognition';
import useSpeechSynthesis from '../../hooks/useSpeechSynthesis';

const MAX_CHAR_COUNT = 500;
const GUEST_SESSION_STORAGE_KEY = 'renewtech_ai_guest_session_id';
const CHAT_STORAGE_PREFIX = 'renewtech_ai_chat_';

/**
 * Generate an unguessable guest session ID
 */
const generateUnguessableId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `guest_${crypto.randomUUID()}`;
  }
  const arr = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
    return `guest_${Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('')}`;
  }
  return `guest_${Date.now()}_${Math.random().toString(36).substring(2, 15)}_${Math.random().toString(36).substring(2, 15)}`;
};

/**
 * Get or create unique guest session ID in sessionStorage (isolated per browser tab/session)
 */
const getGuestSessionId = () => {
  try {
    let id = sessionStorage.getItem(GUEST_SESSION_STORAGE_KEY);
    if (!id || !id.startsWith('guest_')) {
      id = generateUnguessableId();
      sessionStorage.setItem(GUEST_SESSION_STORAGE_KEY, id);
    }
    return id;
  } catch {
    return generateUnguessableId();
  }
};

/**
 * Determine isolated session key based on authenticated user or guest session
 */
const getActiveSessionKey = (user) => {
  const userId = user?._id || user?.id;
  if (userId) {
    return `user_${userId}`;
  }
  return getGuestSessionId();
};

/**
 * Load isolated conversation messages from sessionStorage
 */
const loadSessionMessages = (sessionKey) => {
  if (!sessionKey) return [];
  try {
    const raw = sessionStorage.getItem(`${CHAT_STORAGE_PREFIX}${sessionKey}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

/**
 * Persist isolated conversation messages to sessionStorage
 */
const saveSessionMessages = (sessionKey, msgs) => {
  if (!sessionKey) return;
  try {
    if (!msgs || msgs.length === 0) {
      sessionStorage.removeItem(`${CHAT_STORAGE_PREFIX}${sessionKey}`);
    } else {
      sessionStorage.setItem(`${CHAT_STORAGE_PREFIX}${sessionKey}`, JSON.stringify(msgs));
    }
  } catch (e) {
    console.warn('[UrjaOrbit AI Assistant] Failed to save session messages:', e);
  }
};

/**
 * Clear isolated conversation messages from sessionStorage
 */
const clearSessionMessages = (sessionKey) => {
  if (!sessionKey) return;
  try {
    sessionStorage.removeItem(`${CHAT_STORAGE_PREFIX}${sessionKey}`);
  } catch {
    // ignore
  }
};

const RenewTechAIAssistant = () => {
  const { t, i18n } = useTranslation();
  const { user, isTechnician, isCompany, isAdmin, isAuthenticated } = useAuth();

  const currentUserId = user?._id || user?.id || null;
  const initialSessionKey = useMemo(() => getActiveSessionKey(user), []);

  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState(() => loadSessionMessages(initialSessionKey));
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [lastFailedMessage, setLastFailedMessage] = useState(null);
  const [speakingMessageId, setSpeakingMessageId] = useState(null);

  const activeSessionKeyRef = useRef(initialSessionKey);
  const previousUserIdRef = useRef(currentUserId);
  const sessionGenerationRef = useRef(0);
  const abortControllerRef = useRef(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const panelRef = useRef(null);

  // Voice synthesis hook
  const {
    isSupported: isSpeechSynthesisSupported,
    isSpeaking,
    isMuted,
    speak,
    stop: stopSpeaking,
    toggleMute,
  } = useSpeechSynthesis();

  // Voice recognition hook
  const {
    isSupported: isSpeechRecognitionSupported,
    isListening,
    transcript,
    interimTranscript,
    error: speechRecognitionError,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition({
    onTranscriptChange: (text) => {
      setInputText(text.slice(0, MAX_CHAR_COUNT));
    },
    onFinalTranscript: (text) => {
      setInputText(text.slice(0, MAX_CHAR_COUNT));
    },
  });

  // Scroll to bottom on new messages
  const scrollToBottom = useCallback((smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: smooth ? 'smooth' : 'auto',
      });
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom(false);
    }
  }, [isOpen, messages, isLoading, scrollToBottom]);

  // Sync interim speech transcript to input box in real-time
  useEffect(() => {
    if (isListening && (transcript || interimTranscript)) {
      const combined = `${transcript} ${interimTranscript}`.trim();
      if (combined) {
        setInputText(combined.slice(0, MAX_CHAR_COUNT));
      }
    }
  }, [isListening, transcript, interimTranscript]);

  // Reset speakingMessageId when synthesis stops
  useEffect(() => {
    if (!isSpeaking) {
      setSpeakingMessageId(null);
    }
  }, [isSpeaking]);

  // Teardown speech when panel closes
  const handleClose = useCallback(() => {
    if (isListening) {
      stopListening();
    }
    if (isSpeaking) {
      stopSpeaking();
    }
    setIsOpen(false);
  }, [isListening, isSpeaking, stopListening, stopSpeaking]);

  // Keyboard shortcut to close on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose]);

  /**
   * Session Lifecycle & Authentication Isolation
   * Immediately clears chat view and cancels in-flight requests when:
   * 1. Guest logs in (never import guest chat into user account)
   * 2. User logs out (never leak user messages to the next guest or user)
   * 3. Direct account switch (User A -> User B)
   */
  useEffect(() => {
    const prevUserId = previousUserIdRef.current;
    if (prevUserId !== currentUserId) {
      // 1. Invalidate and abort all in-flight requests
      sessionGenerationRef.current += 1;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }

      // 2. Teardown active audio and reset UI state
      stopSpeaking();
      stopListening();
      setSpeakingMessageId(null);
      setInputText('');
      setApiError(null);
      setLastFailedMessage(null);
      setIsLoading(false);

      // 3. Determine new session key
      let newSessionKey;
      if (currentUserId) {
        // Authenticated user session
        newSessionKey = `user_${currentUserId}`;

        // When logging in from a guest session, ensure the previous guest messages
        // are wiped from temporary storage so they are NEVER imported or merged into the user
        if (!prevUserId) {
          try {
            const oldGuestId = sessionStorage.getItem(GUEST_SESSION_STORAGE_KEY);
            if (oldGuestId) {
              clearSessionMessages(oldGuestId);
              sessionStorage.removeItem(GUEST_SESSION_STORAGE_KEY);
            }
          } catch {
            // ignore
          }
        }
      } else {
        // Logged out -> Allocate a fresh, unguessable guest session
        const newGuestId = generateUnguessableId();
        try {
          sessionStorage.setItem(GUEST_SESSION_STORAGE_KEY, newGuestId);
        } catch {
          // ignore
        }
        newSessionKey = newGuestId;
      }

      activeSessionKeyRef.current = newSessionKey;
      previousUserIdRef.current = currentUserId;

      // 4. Load only the isolated messages belonging to this session key
      const isolated = loadSessionMessages(newSessionKey);
      setMessages(isolated);
    }
  }, [currentUserId, stopSpeaking, stopListening]);

  // Determine user role context label
  const roleContextBadge = useMemo(() => {
    if (!isAuthenticated || !user) {
      return {
        label: t('aiAssistant.roleContext.public', 'Public Visitor'),
        color: 'bg-slate-100 text-slate-700 border-slate-300',
      };
    }
    if (isTechnician) {
      return {
        label: `${t('aiAssistant.roleContext.technician', 'Technician')}: ${user.name || ''}`.trim(),
        color: 'bg-emerald-50 text-emerald-800 border-emerald-300',
      };
    }
    if (isCompany) {
      return {
        label: `${t('aiAssistant.roleContext.epc_company', 'EPC Company')}: ${user.name || ''}`.trim(),
        color: 'bg-sky-50 text-sky-800 border-sky-300',
      };
    }
    if (isAdmin) {
      return {
        label: `${t('aiAssistant.roleContext.admin', 'Admin')}: ${user.name || ''}`.trim(),
        color: 'bg-purple-50 text-purple-800 border-purple-300',
      };
    }
    return {
      label: user.name || 'User',
      color: 'bg-slate-100 text-slate-700 border-slate-300',
    };
  }, [isAuthenticated, user, isTechnician, isCompany, isAdmin, t]);

  // Role-appropriate suggested questions
  const suggestedQuestions = useMemo(() => {
    if (isTechnician) {
      return [
        t('aiAssistant.suggestions.tech1', 'How do I take a skill assessment?'),
        t('aiAssistant.suggestions.tech2', 'Where do I find my Digital Skill Passport?'),
        t('aiAssistant.suggestions.tech3', 'How do I apply for recommended projects?'),
        t('aiAssistant.suggestions.tech4', 'How to upload new renewable certificates?'),
      ];
    }
    if (isCompany) {
      return [
        t('aiAssistant.suggestions.epc1', 'How do I find certified solar/wind technicians?'),
        t('aiAssistant.suggestions.epc2', 'How does technician match scoring work?'),
        t('aiAssistant.suggestions.epc3', 'How to post a project and review applicants?'),
        t('aiAssistant.suggestions.epc4', 'How to assign technicians in workforce management?'),
      ];
    }
    if (isAdmin) {
      return [
        t('aiAssistant.suggestions.admin1', 'How do I audit and verify certificates?'),
        t('aiAssistant.suggestions.admin2', 'Where do I view platform analytics?'),
      ];
    }
    return [
      t('aiAssistant.suggestions.public1', 'What is UrjaOrbit?'),
      t('aiAssistant.suggestions.public2', 'How does Skill Passport verification work?'),
      t('aiAssistant.suggestions.public3', 'How can technicians get hired?'),
      t('aiAssistant.suggestions.public4', 'How can EPC companies post projects?'),
    ];
  }, [isTechnician, isCompany, isAdmin, t]);

  // Send message to backend assistant endpoint with session identity protection
  const sendMessage = async (textToSend) => {
    const query = (textToSend || inputText).trim();
    if (!query) return;

    if (isListening) {
      stopListening();
    }

    setApiError(null);
    setLastFailedMessage(null);
    setInputText('');
    resetTranscript();

    const requestSessionKey = activeSessionKeyRef.current;
    const requestGeneration = sessionGenerationRef.current;

    // Create dedicated AbortController for this request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const userMessageId = `msg_${Date.now()}_u`;
    const userMessage = {
      id: userMessageId,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    saveSessionMessages(requestSessionKey, nextMessages);
    setIsLoading(true);

    try {
      // Build session history strictly from current isolated conversation
      const historyPayload = messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await assistantAPI.chat(
        {
          message: query,
          history: historyPayload,
          language: i18n.language?.startsWith('hi') ? 'hi' : 'en',
          sessionKey: requestSessionKey,
        },
        { signal: controller.signal }
      );

      // GUARD: If session or identity changed while awaiting response, DISCARD immediately!
      if (
        activeSessionKeyRef.current !== requestSessionKey ||
        sessionGenerationRef.current !== requestGeneration
      ) {
        return;
      }

      if (response.data && response.data.success) {
        const replyText = response.data.data.reply;
        const assistantMessageId = `msg_${Date.now()}_a`;
        const assistantMessage = {
          id: assistantMessageId,
          role: 'assistant',
          content: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages((prev) => {
          // Double check session isolation before updating state
          if (
            activeSessionKeyRef.current !== requestSessionKey ||
            sessionGenerationRef.current !== requestGeneration
          ) {
            return prev;
          }
          const next = [...prev, assistantMessage];
          saveSessionMessages(requestSessionKey, next);
          return next;
        });

        // Speak aloud automatically if sound is not muted
        if (!isMuted && isSpeechSynthesisSupported) {
          setSpeakingMessageId(assistantMessageId);
          speak(replyText);
        }
      } else {
        throw new Error(response.data?.message || 'Failed to get answer.');
      }
    } catch (err) {
      // GUARD: Discard if session changed or request was cancelled
      if (
        activeSessionKeyRef.current !== requestSessionKey ||
        sessionGenerationRef.current !== requestGeneration
      ) {
        return;
      }
      if (err.name === 'CanceledError' || err.name === 'AbortError' || err.code === 'ERR_CANCELED') {
        return;
      }

      console.error('[UrjaOrbit AI Assistant Request Failed]:', err);
      const errorCode = err.response?.data?.code;
      const errorMsg = err.response?.data?.message;

      let displayMessage = t('aiAssistant.networkError', 'Network error. Please try again.');
      if (errorCode === 'AI_CONFIG_MISSING') {
        displayMessage = t(
          'aiAssistant.configMissing',
          'AI Assistant preview: API key is not configured on the server.'
        );
      } else if (errorCode === 'AI_PROVIDER_QUOTA_EXCEEDED' || err.response?.status === 402) {
        displayMessage = errorMsg || 'AI quota exceeded. Please check provider limits.';
      } else if (errorCode === 'RATE_LIMIT_EXCEEDED') {
        displayMessage = t(
          'aiAssistant.rateLimitError',
          'Rate limit reached. Please wait a few moments before trying again.'
        );
      } else if (errorMsg) {
        displayMessage = errorMsg;
      }

      setApiError(displayMessage);
      setLastFailedMessage(query);
    } finally {
      if (
        activeSessionKeyRef.current === requestSessionKey &&
        sessionGenerationRef.current === requestGeneration
      ) {
        setIsLoading(false);
      }
    }
  };

  const handleRetry = () => {
    if (lastFailedMessage) {
      sendMessage(lastFailedMessage);
    }
  };

  const handleClearChat = () => {
    if (window.confirm(t('aiAssistant.clearConfirm', 'Are you sure you want to clear this conversation?'))) {
      stopSpeaking();
      stopListening();
      sessionGenerationRef.current += 1;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      setMessages([]);
      clearSessionMessages(activeSessionKeyRef.current);
      setApiError(null);
      setLastFailedMessage(null);
      setInputText('');
      resetTranscript();
    }
  };

  const handlePlayMessage = (msg) => {
    if (speakingMessageId === msg.id && isSpeaking) {
      stopSpeaking();
      setSpeakingMessageId(null);
    } else {
      setSpeakingMessageId(msg.id);
      speak(msg.content);
    }
  };

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      stopSpeaking();
      startListening();
    }
  };

  const handleKeyDownInput = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <div className="fixed bottom-6 right-6 z-40 print:hidden">
        <motion.button
          id="renewtech-ai-assistant-toggle"
          aria-label={t('aiAssistant.openLabel', 'Open UrjaOrbit AI Assistant')}
          title={t('aiAssistant.openLabel', 'Open UrjaOrbit AI Assistant')}
          onClick={() => {
            if (isOpen) {
              handleClose();
            } else {
              setIsOpen(true);
              setTimeout(() => inputRef.current?.focus(), 150);
            }
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`relative group flex items-center justify-center rounded-full shadow-xl transition-all duration-300 focus-ring ${
            isOpen
              ? 'w-[52px] h-[52px] bg-slate-800 text-white shadow-slate-900/30'
              : 'w-14 h-14 bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-600 text-white shadow-emerald-900/30 hover:shadow-emerald-900/40'
          }`}
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <>
              <Sparkles className="w-6 h-6 transition-transform group-hover:rotate-12" />
              {/* Subtle pulse badge for AI readiness */}
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white" />
              </span>
            </>
          )}
        </motion.button>
      </div>

      {/* Assistant Dialog / Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            id="renewtech-ai-assistant-panel"
            ref={panelRef}
            role="dialog"
            aria-label={t('aiAssistant.title', 'UrjaOrbit AI Assistant')}
            aria-modal="false"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed z-40 print:hidden inset-x-3 bottom-[88px] sm:inset-auto sm:right-6 sm:bottom-24 w-auto sm:w-[420px] max-w-[calc(100vw-1.5rem)] h-[580px] max-h-[calc(100vh-7rem)] bg-white rounded-3xl border border-slate-200/90 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-700 text-white px-4 py-3.5 flex items-center justify-between shrink-0 select-none shadow-sm">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0 border border-white/20">
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm leading-tight truncate">
                    {t('aiAssistant.title', 'UrjaOrbit AI Assistant')}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                    <span className="text-[11px] text-emerald-100 font-medium truncate">
                      {roleContextBadge.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action buttons in header */}
              <div className="flex items-center gap-1 shrink-0">
                {/* Voice mute toggle */}
                {isSpeechSynthesisSupported && (
                  <button
                    type="button"
                    onClick={toggleMute}
                    title={
                      isMuted
                        ? t('aiAssistant.unmuteVoice', 'Enable voice playback')
                        : t('aiAssistant.muteVoice', 'Mute voice playback')
                    }
                    aria-label={
                      isMuted
                        ? t('aiAssistant.unmuteVoice', 'Enable voice playback')
                        : t('aiAssistant.muteVoice', 'Mute voice playback')
                    }
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      isMuted
                        ? 'text-white/60 hover:text-white hover:bg-white/10'
                        : 'text-white bg-white/15 hover:bg-white/25'
                    }`}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                )}

                {/* Clear Chat */}
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearChat}
                    title={t('aiAssistant.clearChat', 'Clear conversation')}
                    aria-label={t('aiAssistant.clearChat', 'Clear conversation')}
                    className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}

                {/* Close Button */}
                <button
                  type="button"
                  onClick={handleClose}
                  title={t('aiAssistant.closeLabel', 'Close AI Assistant')}
                  aria-label={t('aiAssistant.closeLabel', 'Close AI Assistant')}
                  className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Conversation Messages Container */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-slate-50/70">
              {/* Default Welcome Card */}
              {messages.length === 0 && (
                <div className="space-y-3">
                  <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
                    <div className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                        <Bot className="w-4 h-4 text-emerald-700" />
                      </div>
                      <div className="text-xs text-slate-700 leading-relaxed space-y-2">
                        <p className="font-semibold text-slate-900">
                          {t('aiAssistant.title', 'UrjaOrbit AI Assistant')}
                        </p>
                        <p>{t('aiAssistant.welcomeMessage')}</p>
                      </div>
                    </div>
                  </div>

                  {/* Suggestion Chips */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-1">
                      {t('aiAssistant.suggestions.title', 'Suggested questions:')}
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {suggestedQuestions.map((q, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => sendMessage(q)}
                          className="text-left text-xs bg-white hover:bg-emerald-50 hover:border-emerald-300 text-slate-700 hover:text-emerald-900 border border-slate-200/80 rounded-xl px-3 py-2 transition-all duration-150 flex items-center justify-between group shadow-2xs cursor-pointer"
                        >
                          <span className="truncate pr-2">{q}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Message History */}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2 ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-6 h-6 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0 mt-1">
                      <Bot className="w-3.5 h-3.5 text-emerald-700" />
                    </div>
                  )}

                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs ${
                      msg.role === 'user'
                        ? 'bg-emerald-600 text-white rounded-br-sm font-medium'
                        : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-sm'
                    }`}
                  >
                    <div className="whitespace-pre-wrap break-words">{msg.content}</div>

                    <div
                      className={`flex items-center justify-between gap-3 mt-1.5 text-[10px] ${
                        msg.role === 'user' ? 'text-emerald-100' : 'text-slate-400'
                      }`}
                    >
                      <span>{msg.timestamp}</span>

                      {/* Read aloud control for assistant responses */}
                      {msg.role === 'assistant' && isSpeechSynthesisSupported && (
                        <button
                          type="button"
                          onClick={() => handlePlayMessage(msg)}
                          title={
                            speakingMessageId === msg.id && isSpeaking
                              ? t('aiAssistant.stopSpeaking', 'Stop speaking')
                              : t('aiAssistant.speakResponse', 'Read response aloud')
                          }
                          aria-label={
                            speakingMessageId === msg.id && isSpeaking
                              ? t('aiAssistant.stopSpeaking', 'Stop speaking')
                              : t('aiAssistant.speakResponse', 'Read response aloud')
                          }
                          className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-900 transition-colors cursor-pointer"
                        >
                          {speakingMessageId === msg.id && isSpeaking ? (
                            <>
                              <Square className="w-2.5 h-2.5 fill-emerald-700" />
                              <span>{t('aiAssistant.stopSpeaking', 'Stop')}</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3" />
                              <span>{t('aiAssistant.replay', 'Listen')}</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {msg.role === 'user' && (
                    <div className="w-6 h-6 rounded-lg bg-slate-200 flex items-center justify-center shrink-0 mt-1">
                      <User className="w-3.5 h-3.5 text-slate-600" />
                    </div>
                  )}
                </div>
              ))}

              {/* Loading Indicator */}
              {isLoading && (
                <div className="flex items-start gap-2 justify-start">
                  <div className="w-6 h-6 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-3.5 h-3.5 text-emerald-700" />
                  </div>
                  <div className="bg-white border border-slate-200/80 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-slate-600 flex items-center gap-2 shadow-2xs">
                    <Loader2 className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
                    <span>{t('aiAssistant.processing', 'Thinking...')}</span>
                  </div>
                </div>
              )}

              {/* Error Banner with Retry */}
              {apiError && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-800 space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <p className="flex-1 leading-snug">{apiError}</p>
                  </div>
                  {lastFailedMessage && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleRetry}
                        className="font-bold text-xs bg-rose-600 hover:bg-rose-700 text-white px-3 py-1 rounded-lg transition-colors cursor-pointer shadow-sm"
                      >
                        {t('aiAssistant.retry', 'Retry')}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Speech Recognition Error Banner */}
              {speechRecognitionError && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-xs text-amber-800 flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="flex-1 leading-tight">
                    {t(
                      `aiAssistant.${speechRecognitionError}`,
                      'Speech recognition encountered an issue. You can type instead.'
                    )}
                  </span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Active Listening Animated Bar */}
            {isListening && (
              <div className="bg-emerald-50 border-t border-emerald-200/80 px-4 py-2 flex items-center justify-between text-xs text-emerald-800">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-3 bg-emerald-600 rounded-full animate-bounce" />
                    <span className="w-1.5 h-4 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.15s]" />
                    <span className="w-1.5 h-2 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.3s]" />
                  </div>
                  <span className="font-semibold">{t('aiAssistant.listening', 'Listening...')}</span>
                  {interimTranscript && (
                    <span className="text-slate-600 italic truncate max-w-[170px]">
                      "{interimTranscript}"
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={stopListening}
                  className="font-bold text-[11px] text-emerald-700 hover:text-emerald-900 bg-emerald-100 hover:bg-emerald-200 px-2 py-0.5 rounded-md transition-colors cursor-pointer"
                >
                  {t('aiAssistant.stopListening', 'Done')}
                </button>
              </div>
            )}

            {/* Input & Footer Controls */}
            <div className="bg-white border-t border-slate-200/90 p-3 space-y-2 shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="flex items-center gap-2"
              >
                <div className="relative flex-1">
                  <input
                    ref={inputRef}
                    id="renewtech-ai-assistant-input"
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value.slice(0, MAX_CHAR_COUNT))}
                    onKeyDown={handleKeyDownInput}
                    placeholder={
                      isListening
                        ? t('aiAssistant.listeningPlaceholder', 'Listening... Speak now')
                        : t('aiAssistant.inputPlaceholder', 'Ask a question or tap mic...')
                    }
                    disabled={isLoading}
                    maxLength={MAX_CHAR_COUNT}
                    className="w-full bg-slate-50 border border-slate-200/90 rounded-xl pl-3.5 pr-8 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus-ring transition-all"
                  />
                  {inputText && (
                    <button
                      type="button"
                      onClick={() => setInputText('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      title="Clear input"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Microphone Button */}
                {isSpeechRecognitionSupported && (
                  <button
                    type="button"
                    onClick={handleMicToggle}
                    disabled={isLoading}
                    title={
                      isListening
                        ? t('aiAssistant.stopListening', 'Stop listening')
                        : t('aiAssistant.micButton', 'Voice input')
                    }
                    aria-label={
                      isListening
                        ? t('aiAssistant.stopListening', 'Stop listening')
                        : t('aiAssistant.micButton', 'Voice input')
                    }
                    className={`p-2.5 rounded-xl border transition-all duration-150 flex items-center justify-center shrink-0 cursor-pointer focus-ring ${
                      isListening
                        ? 'bg-rose-500 border-rose-600 text-white animate-pulse shadow-md'
                        : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="w-4 h-4" />
                    ) : (
                      <Mic className="w-4 h-4 text-emerald-700" />
                    )}
                  </button>
                )}

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={!inputText.trim() || isLoading}
                  title={t('aiAssistant.send', 'Send')}
                  aria-label={t('aiAssistant.send', 'Send')}
                  className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white shadow-sm transition-all shrink-0 cursor-pointer focus-ring"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              {/* Privacy Notice in Footer */}
              <div className="flex items-center justify-between text-[10px] text-slate-400 px-1 pt-0.5">
                <span className="truncate pr-2">
                  {t('aiAssistant.disclaimer', 'Guidance only • Live AI assistant')}
                </span>
                <span className="font-mono text-slate-400 shrink-0">
                  {inputText.length}/{MAX_CHAR_COUNT}
                </span>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};

export default RenewTechAIAssistant;

import { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Custom React Hook for Browser Speech Recognition (Web Speech API)
 * Supports English (en-US / en-IN) and Hindi (hi-IN)
 * Provides clean error handling, permission tracking, and automatic resource teardown.
 */
export const useSpeechRecognition = ({ onTranscriptChange, onFinalTranscript } = {}) => {
  const { i18n } = useTranslation();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState(null);
  const [isSupported, setIsSupported] = useState(false);

  const recognitionRef = useRef(null);
  const isManuallyStoppedRef = useRef(false);
  const transcriptRef = useRef('');

  // Determine browser speech recognition availability
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsSupported(Boolean(SpeechRecognition));
  }, []);

  // Map i18n language to BCP 47 language code for speech recognition
  const getLanguageCode = useCallback(() => {
    const lang = i18n.language || 'en';
    if (lang.startsWith('hi')) {
      return 'hi-IN';
    }
    return 'en-IN'; // Default to Indian English for platform context
  }, [i18n.language]);

  // Teardown recognition instance
  const cleanupRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch (e) {
        // Ignore abort errors on cleanup
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimTranscript('');
  }, []);

  // Stop listening explicitly
  const stopListening = useCallback(() => {
    isManuallyStoppedRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        cleanupRecognition();
      }
    }
    setIsListening(false);
  }, [cleanupRecognition]);

  // Start listening upon user explicit action
  const startListening = useCallback(() => {
    setError(null);
    setTranscript('');
    transcriptRef.current = '';
    setInterimTranscript('');
    isManuallyStoppedRef.current = false;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError('speechNotSupported');
      return;
    }

    cleanupRecognition();

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false; // Stop after a complete utterance
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang = getLanguageCode();

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      recognition.onresult = (event) => {
        let currentInterim = '';
        let currentFinal = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            currentFinal += item[0].transcript;
          } else {
            currentInterim += item[0].transcript;
          }
        }

        const trimmedFinal = currentFinal.trim();
        const trimmedInterim = currentInterim.trim();

        if (trimmedInterim) {
          setInterimTranscript(trimmedInterim);
        }

        if (trimmedFinal) {
          const updated = transcriptRef.current
            ? `${transcriptRef.current} ${trimmedFinal}`
            : trimmedFinal;
          transcriptRef.current = updated;
          setTranscript(updated);
          if (onTranscriptChange) {
            onTranscriptChange(updated);
          }
          setInterimTranscript('');
          if (onFinalTranscript) {
            onFinalTranscript(trimmedFinal);
          }
        }
      };

      recognition.onerror = (event) => {
        console.warn('[Speech Recognition Event Error]:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setError('micPermissionDenied');
        } else if (event.error === 'no-speech') {
          // No speech detected, not a fatal failure
          if (!isManuallyStoppedRef.current) {
            setError(null);
          }
        } else if (event.error === 'aborted') {
          // Explicit abort, ignore
        } else {
          setError('speechError');
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('[Speech Recognition Start Error]:', err);
      setError('speechError');
      setIsListening(false);
    }
  }, [cleanupRecognition, getLanguageCode, onTranscriptChange, onFinalTranscript]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupRecognition();
    };
  }, [cleanupRecognition]);

  return {
    isSupported,
    isListening,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript: () => {
      transcriptRef.current = '';
      setTranscript('');
      setInterimTranscript('');
      setError(null);
    },
  };
};

export default useSpeechRecognition;

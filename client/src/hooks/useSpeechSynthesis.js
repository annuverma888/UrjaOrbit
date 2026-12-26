import { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Clean markdown symbols for natural speech synthesis
 */
const sanitizeForSpeech = (text) => {
  if (!text) return '';
  return text
    .replace(/[*#_`~>[\]()]/g, ' ') // Remove markdown punctuation
    .replace(/https?:\/\/\S+/g, 'link') // Replace URLs with word 'link'
    .replace(/\s+/g, ' ') // Collapse multiple whitespace
    .trim();
};

/**
 * Custom React Hook for Browser Speech Synthesis (Web Speech API)
 * Supports bilingual voice selection (Hindi and English), muting, stop, and clean cleanup.
 */
export const useSpeechSynthesis = () => {
  const { i18n } = useTranslation();
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [voices, setVoices] = useState([]);
  const activeUtteranceRef = useRef(null);

  // Initialize SpeechSynthesis support and load voices
  useEffect(() => {
    const supported =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      'SpeechSynthesisUtterance' in window;

    setIsSupported(supported);

    if (supported) {
      const updateVoices = () => {
        try {
          const available = window.speechSynthesis.getVoices();
          setVoices(available || []);
        } catch (e) {
          console.warn('[SpeechSynthesis] Failed to get voices:', e);
        }
      };

      updateVoices();

      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', updateVoices);
        return () => {
          window.speechSynthesis.removeEventListener('voiceschanged', updateVoices);
        };
      } else if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = updateVoices;
        return () => {
          if (window.speechSynthesis.onvoiceschanged === updateVoices) {
            window.speechSynthesis.onvoiceschanged = null;
          }
        };
      }
    }
  }, []);

  // Stop current speech playback
  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        // Ignore cancel errors
      }
    }
    activeUtteranceRef.current = null;
    setIsSpeaking(false);
  }, []);

  // Speak text aloud
  const speak = useCallback(
    (text, overrideLanguage = null) => {
      if (isMuted || !text) return;

      const supported =
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        'SpeechSynthesisUtterance' in window;

      if (!supported) return;

      // Cancel previous speech to prevent overlapping voices
      stop();

      const cleanText = sanitizeForSpeech(text);
      if (!cleanText) return;

      const targetLang = overrideLanguage || i18n.language || 'en';
      const isHindi = targetLang.startsWith('hi');

      try {
        const utterance = new window.SpeechSynthesisUtterance(cleanText);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        // Choose appropriate voice
        if (voices.length > 0) {
          let selectedVoice = null;

          if (isHindi) {
            // Find Hindi voice
            selectedVoice = voices.find(
              (v) =>
                v.lang &&
                (v.lang.toLowerCase().includes('hi') ||
                  v.lang.toLowerCase().includes('hin'))
            );
          } else {
            // Find English (prefer en-IN or en-US)
            selectedVoice =
              voices.find((v) => v.lang === 'en-IN') ||
              voices.find((v) => v.lang === 'en-US') ||
              voices.find((v) => v.lang.startsWith('en'));
          }

          if (selectedVoice) {
            utterance.voice = selectedVoice;
            utterance.lang = selectedVoice.lang;
          } else {
            utterance.lang = isHindi ? 'hi-IN' : 'en-US';
          }
        } else {
          utterance.lang = isHindi ? 'hi-IN' : 'en-US';
        }

        utterance.onstart = () => {
          setIsSpeaking(true);
        };

        utterance.onend = () => {
          setIsSpeaking(false);
          activeUtteranceRef.current = null;
        };

        utterance.onerror = (e) => {
          console.warn('[SpeechSynthesis Playback Warning]:', e.error);
          setIsSpeaking(false);
          activeUtteranceRef.current = null;
        };

        activeUtteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.error('[SpeechSynthesis Error]:', err);
        setIsSpeaking(false);
      }
    },
    [isMuted, i18n.language, voices, stop]
  );

  // Toggle voice mute
  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) {
        stop();
      }
      return next;
    });
  }, [stop]);

  // Teardown speech on unmount
  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    isSupported,
    isSpeaking,
    isMuted,
    speak,
    stop,
    toggleMute,
  };
};

export default useSpeechSynthesis;

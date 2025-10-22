
import { useState, useEffect, useCallback } from 'react';

export const useSpeechSynthesis = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [spokenText, setSpokenText] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);

  // Effect to load and select a more human-like voice
  useEffect(() => {
    const loadVoices = () => {
      if (!('speechSynthesis' in window)) return;
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        // This is a heuristic to find a high-quality, human-sounding voice.
        // The availability of voices varies by browser and OS.
        // We prioritize known high-quality voices and then fall back gracefully.
        const humanVoice = 
          voices.find(v => v.name === 'Google US English' && v.lang.startsWith('en')) ||
          voices.find(v => v.name === 'Microsoft Zira Desktop - English (United States)' && v.lang.startsWith('en')) ||
          voices.find(v => v.name === 'Samantha' && v.lang.startsWith('en')) ||
          voices.find(v => v.name === 'Alex' && v.lang.startsWith('en')) ||
          voices.find(v => v.lang.startsWith('en-US') && !v.localService) ||
          voices.find(v => v.lang.startsWith('en-GB') && !v.localService) ||
          voices.find(v => v.lang.startsWith('en-US')) ||
          voices.find(v => v.lang.startsWith('en-GB')) ||
          voices.find(v => v.lang.startsWith('en')); // Fallback to any english voice

        setSelectedVoice(humanVoice || voices[0] || null);
      }
    };

    // The 'voiceschanged' event is fired when the list of voices has been loaded.
    window.speechSynthesis.onvoiceschanged = loadVoices;
    // Call it once manually in case the event has already fired.
    loadVoices();

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  const handleEnd = useCallback(() => {
    setIsPlaying(false);
    setIsPaused(false);
    setSpokenText(null);
  }, []);

  const play = useCallback(({ text }: { text: string }) => {
    if (!('speechSynthesis' in window)) {
        console.error("Text-to-speech not supported in this browser.");
        return;
    }
      
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
    }

    // A slight delay to ensure cancel has finished on all browsers.
    setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.onend = handleEnd;
        utterance.onerror = (event) => {
            console.error("SpeechSynthesis Error", event);
            handleEnd();
        };
        
        // Use the selected human-like voice if available
        if (selectedVoice) {
            utterance.voice = selectedVoice;
            // Some high-quality voices sound better with a slightly lower pitch and rate
            utterance.pitch = 1;
            utterance.rate = 0.95;
        }

        speechSynthesis.speak(utterance);
        setIsPlaying(true);
        setIsPaused(false);
        setSpokenText(text);
    }, 100);

  }, [handleEnd, selectedVoice]);
  
  const pause = useCallback(() => {
    if (speechSynthesis.speaking && !speechSynthesis.paused) {
      speechSynthesis.pause();
      setIsPaused(true);
      setIsPlaying(false);
    }
  }, []);

  const resume = useCallback(() => {
    if (speechSynthesis.paused) {
      speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
    }
  }, []);

  const cancel = useCallback(() => {
    if (speechSynthesis.speaking || speechSynthesis.paused) {
      // onend is not always called on cancel, so we reset state manually.
      speechSynthesis.cancel();
      handleEnd(); 
    }
  }, [handleEnd]);

  useEffect(() => {
    // When the component unmounts, cancel any ongoing speech
    return () => {
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
      }
    };
  }, []);
  
  return { play, pause, resume, cancel, isPlaying, isPaused, spokenText };
};

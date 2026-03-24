import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { generateDyskoSpeech } from '../services/gemini';
import { Volume2, VolumeX, MessageCircle, Play } from 'lucide-react';
import { speak } from '../lib/speech';

interface DyskoProps {
  message?: string;
  isSpeaking?: boolean;
  onSpeechEnd?: () => void;
  showChat?: boolean;
  onToggleChat?: () => void;
}

export const DyskoMascot: React.FC<DyskoProps> = ({ 
  message, 
  isSpeaking = false, 
  onSpeechEnd,
  showChat = false,
  onToggleChat
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const lastMessageRef = useRef<string | null>(null);

  useEffect(() => {
    // Only auto-speak if it's a NEW message and isSpeaking is true
    if (message && isSpeaking && message !== lastMessageRef.current) {
      lastMessageRef.current = message;
      handleSpeech(message);
    }
  }, [message, isSpeaking]);

  const handleSpeech = (text: string) => {
    setIsPlaying(true);
    speak(text);
    
    // Web Speech API doesn't always have reliable onend in all browsers/iframes,
    // so we'll estimate duration or just use a timeout for the animation
    const duration = text.length * 80; // Rough estimate
    setTimeout(() => {
      setIsPlaying(false);
      onSpeechEnd?.();
    }, Math.max(1000, duration));
  };

  return (
    <div className="relative flex flex-col items-center">
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="absolute -top-24 bg-white p-4 rounded-2xl shadow-xl border-4 border-green-500 max-w-[250px] z-10"
          >
            <p className="text-green-800 font-bold text-center text-lg leading-tight">
              {message}
            </p>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[15px] border-t-green-500" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        animate={isPlaying ? {
          scale: [1, 1.1, 1],
          rotate: [0, -5, 5, 0],
        } : {
          y: [0, -10, 0],
        }}
        transition={{
          duration: isPlaying ? 0.4 : 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="w-48 h-48 relative cursor-pointer flex items-center justify-center text-9xl select-none"
        onClick={() => message && handleSpeech(message)}
      >
        <span role="img" aria-label="lion mascot" className="drop-shadow-2xl">
          🦁
        </span>

        {isPlaying && (
          <div className="absolute -right-6 top-1/2 -translate-y-1/2 bg-green-500 p-3 rounded-2xl text-white shadow-lg animate-bounce border-2 border-white">
            <Volume2 size={24} />
          </div>
        )}
      </motion.div>

      <div className="mt-4 flex gap-4">
        <button 
          onClick={() => message && handleSpeech(message)}
          disabled={isPlaying}
          className={`p-4 rounded-full shadow-lg transition-all transform hover:scale-110 flex items-center justify-center ${
            isPlaying 
              ? 'bg-green-500 text-white' 
              : 'bg-yellow-400 hover:bg-yellow-500 text-yellow-900'
          }`}
        >
          {isPlaying ? (
            <Volume2 size={24} className="animate-pulse" />
          ) : (
            <Volume2 size={24} />
          )}
        </button>
        
        {onToggleChat && (
          <button 
            onClick={onToggleChat}
            className="p-4 rounded-full bg-green-500 hover:bg-green-600 text-white shadow-lg transition-all transform hover:scale-110 flex items-center justify-center"
          >
            <MessageCircle size={24} />
          </button>
        )}
      </div>
    </div>
  );
};

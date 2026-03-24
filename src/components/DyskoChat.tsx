import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, X, Mic, MicOff, Volume2, VolumeX, Loader2, MessageSquare } from 'lucide-react';
import { getGrokChatResponse } from '../services/grok';
import ReactMarkdown from 'react-markdown';
import { DyskoMascot } from './DyskoMascot';

interface DyskoChatProps {
  isOpen: boolean;
  onClose: () => void;
  context: string;
}

export const DyskoChat: React.FC<DyskoChatProps> = ({ isOpen, onClose, context }) => {
  const [messages, setMessages] = useState<any[]>([
    { role: 'assistant', content: "Roar! I'm Dysko. How can I help you today, explorer?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input.trim();
    setInput('');
    
    const newMessages = [
      ...messages,
      { role: 'user', content: userMsg }
    ];
    
    setMessages(newMessages);
    setIsTyping(true);

    try {
      const response = await getGrokChatResponse(userMsg, context, messages);
      setMessages(prev => [...prev, response]);
      
      if (!isMuted) {
        const utterance = new SpeechSynthesisUtterance(response.content);
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-[#e0e5ec] flex flex-col font-sans overflow-hidden"
        >
          {/* Header */}
          <header className="p-8 flex items-center justify-between bg-white/30 backdrop-blur-md border-b border-white/20">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-full bg-[#e0e5ec] shadow-[4px_4px_8px_#a3b1c6,-4px_-4px_8px_#ffffff] flex items-center justify-center overflow-hidden border-2 border-green-500">
                <span className="text-3xl">🦁</span>
              </div>
              <div>
                <h2 className="text-3xl font-black text-green-900 tracking-tighter">DYSKO LIVE</h2>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-green-700 font-bold uppercase text-sm tracking-widest">Connected</span>
                </div>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-4 rounded-2xl bg-[#e0e5ec] shadow-[6px_6px_12px_#a3b1c6,-6px_-6px_12px_#ffffff] hover:shadow-[inset_4px_4px_8px_#a3b1c6,inset_-4px_-4px_8px_#ffffff] text-red-500 transition-all"
            >
              <X size={32} />
            </button>
          </header>

          {/* Main View */}
          <div className="flex-1 flex flex-col lg:flex-row p-8 gap-8 overflow-hidden">
            {/* Mascot Video Area */}
            <div className="flex-1 bg-[#e0e5ec] rounded-[60px] shadow-[inset_20px_20px_40px_#a3b1c6,inset_-20px_-20px_40px_#ffffff] relative flex items-center justify-center overflow-hidden border-8 border-white/50">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent pointer-events-none" />
              
              <div className="scale-150 transform">
                <DyskoMascot 
                  message={isTyping ? "Thinking..." : messages[messages.length - 1]?.content} 
                  isSpeaking={!isTyping} 
                />
              </div>

              {isTyping && (
                <div className="absolute bottom-12 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-md px-8 py-4 rounded-full shadow-xl flex items-center gap-3">
                  <Loader2 size={24} className="text-green-500 animate-spin" />
                  <span className="text-green-900 font-black tracking-widest uppercase text-sm">Dysko is thinking...</span>
                </div>
              )}

              {/* Controls */}
              <div className="absolute bottom-8 right-8 flex flex-col gap-4">
                <button 
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-5 rounded-3xl shadow-lg transition-all ${isMuted ? 'bg-red-500 text-white' : 'bg-white text-green-600'}`}
                >
                  {isMuted ? <VolumeX size={28} /> : <Volume2 size={28} />}
                </button>
              </div>
            </div>

            {/* Chat History Area */}
            <div className="w-full lg:w-[450px] flex flex-col gap-6 overflow-hidden">
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#e0e5ec] rounded-[40px] shadow-[inset_10px_10px_20px_#a3b1c6,inset_-10px_-10px_20px_#ffffff] border-4 border-white/20">
                {messages.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] p-6 rounded-3xl shadow-md ${
                      msg.role === 'user' 
                        ? 'bg-green-500 text-white rounded-br-none' 
                        : 'bg-white text-green-900 rounded-bl-none border-2 border-green-100'
                    }`}>
                      <div className="prose prose-sm prose-green leading-relaxed font-bold">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Input Area */}
              <div className="bg-[#e0e5ec] p-6 rounded-[40px] shadow-[15px_15px_30px_#a3b1c6,-15px_-15px_30px_#ffffff] border-4 border-white/50 flex items-center gap-4">
                <button 
                  onClick={toggleListening}
                  className={`p-5 rounded-2xl shadow-md transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white text-green-600 hover:bg-green-50'}`}
                >
                  {isListening ? <MicOff size={28} /> : <Mic size={28} />}
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Type or speak to Dysko..."
                  className="flex-1 bg-white/50 p-5 rounded-2xl focus:outline-none focus:ring-4 focus:ring-green-500/20 text-green-900 font-bold text-lg placeholder:text-gray-400"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white p-5 rounded-2xl shadow-[0_8px_16px_rgba(34,197,94,0.3)] transition-all transform hover:scale-105 active:scale-95"
                >
                  <Send size={28} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

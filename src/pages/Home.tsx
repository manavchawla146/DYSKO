import React, { useState } from 'react';
import { motion } from 'motion/react';
import { DyskoMascot } from '../components/DyskoMascot';
import { DyskoChat } from '../components/DyskoChat';
import { UserProfile } from '../types';
import { Play, Award, Settings, UserCircle, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface HomeProps {
  user: UserProfile;
  onStartExercise: () => void;
}

const LEVELS = [
  { id: 1, title: "Phonics Path", type: "phonics", icon: "🦁" },
  { id: 2, title: "Visual Valley", type: "visual", icon: "🐘" },
  { id: 3, title: "Memory Mountain", type: "memory", icon: "🦒" },
  { id: 4, title: "Rhyme River", type: "phonics", icon: "🐊" },
  { id: 5, title: "Letter Lake", type: "visual", icon: "🦩" },
  { id: 6, title: "Word Waterfall", type: "reading", icon: "🦓" },
  { id: 7, title: "Sound Safari", type: "phonics", icon: "🐆" },
  { id: 8, title: "Pattern Plains", type: "visual", icon: "🦏" },
  { id: 9, title: "Story Stream", type: "reading", icon: "🐒" },
  { id: 10, title: "Jungle Master", type: "mixed", icon: "👑" },
];

export const Home: React.FC<HomeProps> = ({ user, onStartExercise }) => {
  const navigate = useNavigate();
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#e0e5ec] flex flex-col items-center p-8 relative overflow-hidden">
      <header className="z-20 w-full max-w-4xl flex justify-between items-center mb-12">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-[#e0e5ec] rounded-3xl shadow-[9px_9px_16px_#a3b1c6,-9px_-9px_16px_#ffffff] flex items-center justify-center border-2 border-white/50">
            <UserCircle size={48} className="text-green-600" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-green-900">{user.name}</h2>
            <div className="flex gap-6 mt-1">
              <span className="text-sm font-black text-green-700 bg-[#e0e5ec] px-4 py-1 rounded-full shadow-[inset_2px_2px_5px_#a3b1c6,inset_-2px_-2px_5px_#ffffff] flex items-center gap-2">
                <Award size={16} /> Level {user.currentLevel}
              </span>
              <span className="text-sm font-black text-orange-600 bg-[#e0e5ec] px-4 py-1 rounded-full shadow-[inset_2px_2px_5px_#a3b1c6,inset_-2px_-2px_5px_#ffffff] flex items-center gap-2">
                <Star size={16} fill="currentColor" /> {user.xp} XP
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={() => navigate('/parent')}
          className="p-5 bg-[#e0e5ec] rounded-3xl shadow-[9px_9px_16px_#a3b1c6,-9px_-9px_16px_#ffffff] text-green-700 hover:shadow-[inset_4px_4px_8px_#a3b1c6,inset_-4px_-4px_8px_#ffffff] transition-all transform active:scale-95"
        >
          <Settings size={28} />
        </button>
      </header>

      <div className="z-10 w-full max-w-md flex flex-col items-center gap-16 pb-32">
        <div className="bg-[#e0e5ec] p-10 rounded-[50px] shadow-[20px_20px_60px_#a3b1c6,-20px_-20px_60px_#ffffff] w-full">
          <DyskoMascot 
            message={`Welcome back, explorer! Which path shall we take today?`} 
            isSpeaking={true}
            onToggleChat={() => setIsChatOpen(!isChatOpen)}
          />
        </div>

        {/* Level Map Path */}
        <div className="relative w-full flex flex-col items-center gap-20 py-12">
          {LEVELS.map((level, index) => {
            const isUnlocked = user.currentLevel >= level.id;
            const isCurrent = user.currentLevel === level.id;
            const xOffset = Math.sin(index * 1.5) * 100;

            return (
              <motion.div
                key={level.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                style={{ x: xOffset }}
                className="relative"
              >
                <button
                  disabled={!isUnlocked}
                  onClick={() => navigate(`/adventure/${level.id}`)}
                  className={`
                    w-28 h-28 rounded-full flex items-center justify-center text-5xl
                    transition-all transform hover:scale-110 active:scale-90
                    ${isUnlocked 
                      ? 'bg-[#e0e5ec] shadow-[9px_9px_16px_#a3b1c6,-9px_-9px_16px_#ffffff] cursor-pointer' 
                      : 'bg-[#e0e5ec] shadow-[inset_4px_4px_8px_#a3b1c6,inset_-4px_-4px_8px_#ffffff] cursor-not-allowed grayscale opacity-50'
                    }
                    ${isCurrent ? 'ring-8 ring-green-400/30 animate-bounce' : ''}
                  `}
                >
                  {isUnlocked ? level.icon : '🔒'}
                  {isCurrent && (
                    <div className="absolute -top-10 bg-green-500 text-white text-xs font-black px-4 py-2 rounded-full shadow-lg whitespace-nowrap border-2 border-white">
                      CURRENT
                    </div>
                  )}
                </button>
                <div className={`mt-4 text-center font-black text-sm uppercase tracking-widest ${isUnlocked ? 'text-green-900' : 'text-gray-400'}`}>
                  {level.title}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <DyskoChat 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        context={`User: ${user.name}, Level: ${user.currentLevel}, Type: ${user.dyslexiaType}`}
      />
    </div>
  );
};


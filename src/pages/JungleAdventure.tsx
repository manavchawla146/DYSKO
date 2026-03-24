import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DyskoMascot } from '../components/DyskoMascot';
import { UserProfile, ProgressLog } from '../types';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Award, Star, Trophy, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { generateCustomExercises } from '../services/gemini';

interface JungleAdventureProps {
  user: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onAddLog: (log: ProgressLog) => void;
}

export const JungleAdventure: React.FC<JungleAdventureProps> = ({ user, onUpdateProfile, onAddLog }) => {
  const { levelId } = useParams();
  const [exercises, setExercises] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentExerciseIdx, setCurrentExerciseIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [isLevelComplete, setIsLevelComplete] = useState(false);
  const navigate = useNavigate();

  const currentLevelId = parseInt(levelId || '1');

  useEffect(() => {
    const fetchExercises = async () => {
      setIsLoading(true);
      const curatedExercises = await generateCustomExercises(
        user.dyslexiaType || 'phonological',
        user.detailedAssessmentResults || []
      );
      setExercises(curatedExercises);
      setIsLoading(false);
    };
    fetchExercises();
  }, [user.dyslexiaType, user.detailedAssessmentResults, currentLevelId]);

  const currentExercise = exercises[currentExerciseIdx];

  const handleOptionSelect = (option: string) => {
    if (isCorrect !== null) return;
    setSelectedOption(option);
    const correct = option === currentExercise.correctAnswer;
    setIsCorrect(correct);

    // Log progress
    const log: ProgressLog = {
      userId: user.uid,
      exerciseId: currentExercise.id || `ex_${Date.now()}`,
      type: currentExercise.type,
      score: correct ? 100 : 0,
      timeTaken: 15,
      errors: correct ? [] : [option],
      timestamp: new Date().toISOString()
    };
    onAddLog(log);

    setTimeout(() => {
      const isLastExercise = currentExerciseIdx === exercises.length - 1;
      if (isLastExercise && correct) {
        const newXp = user.xp + 50;
        const nextLevel = user.currentLevel === currentLevelId ? user.currentLevel + 1 : user.currentLevel;
        onUpdateProfile({
          ...user,
          xp: newXp,
          currentLevel: nextLevel,
          lastActive: new Date().toISOString()
        });
        setIsLevelComplete(true);
      } else if (correct) {
        setCurrentExerciseIdx(prev => prev + 1);
        setSelectedOption(null);
        setIsCorrect(null);
      } else {
        // Allow retry or just move on? Let's allow retry for now
        setSelectedOption(null);
        setIsCorrect(null);
      }
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#e0e5ec] p-8 flex flex-col font-sans">
      <header className="flex items-center justify-between mb-12">
        <button 
          onClick={() => navigate('/')}
          className="p-4 rounded-2xl bg-[#e0e5ec] shadow-[6px_6px_12px_#a3b1c6,-6px_-6px_12px_#ffffff] hover:shadow-[inset_4px_4px_8px_#a3b1c6,inset_-4px_-4px_8px_#ffffff] text-green-800 transition-all"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex gap-6">
          <div className="bg-[#e0e5ec] px-8 py-4 rounded-3xl shadow-[9px_9px_16px_#a3b1c6,-9px_-9px_16px_#ffffff] border-2 border-green-100 flex items-center gap-3">
            <Award className="text-yellow-500 w-6 h-6" />
            <span className="font-black text-green-800 text-xl tracking-tight">Level {currentLevelId}</span>
          </div>
          <div className="bg-[#e0e5ec] px-8 py-4 rounded-3xl shadow-[9px_9px_16px_#a3b1c6,-9px_-9px_16px_#ffffff] border-2 border-green-100 flex items-center gap-3">
            <Star className="text-orange-500 w-6 h-6" fill="currentColor" />
            <span className="font-black text-green-800 text-xl tracking-tight">{user.xp} XP</span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center"
            >
              <div className="relative w-32 h-32 mx-auto mb-8">
                <Loader2 size={128} className="text-green-500 animate-spin opacity-20" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl">🦁</span>
                </div>
              </div>
              <h2 className="text-4xl font-black text-green-900 mb-4">Curating your jungle path...</h2>
              <p className="text-green-700 font-bold text-xl">Dysko is picking the best exercises for you!</p>
            </motion.div>
          ) : isLevelComplete ? (
            <motion.div
              key="complete"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center bg-[#e0e5ec] p-16 rounded-[60px] shadow-[30px_30px_60px_#a3b1c6,-30px_-30px_60px_#ffffff] border-8 border-white/50"
            >
              <div className="relative w-48 h-48 mx-auto mb-8">
                <Trophy size={192} className="text-yellow-500 drop-shadow-2xl" />
                <motion.div 
                  animate={{ scale: [1, 1.2, 1] }} 
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute -top-4 -right-4 text-6xl"
                >
                  ✨
                </motion.div>
              </div>
              <h2 className="text-6xl font-black text-green-900 mb-6 tracking-tighter">LEVEL COMPLETE!</h2>
              <p className="text-3xl text-green-700 mb-12 font-bold italic">"You're becoming a true jungle master!"</p>
              <button
                onClick={() => navigate('/')}
                className="bg-green-500 hover:bg-green-600 text-white px-16 py-8 rounded-[32px] font-black text-3xl shadow-[0_10px_20px_rgba(34,197,94,0.4)] transition-all transform hover:scale-105 active:scale-95 border-b-8 border-green-700"
              >
                BACK TO MAP
              </button>
            </motion.div>
          ) : currentExercise ? (
            <div key="exercise" className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center w-full">
              <div className="space-y-8">
                <DyskoMascot 
                  message={isCorrect === true ? "ROAR-SOME! You got it!" : isCorrect === false ? "Almost there! Try again, explorer!" : currentExercise.question} 
                  isSpeaking={true} 
                />
                {isCorrect !== null && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-6 rounded-3xl font-bold text-xl shadow-inner ${isCorrect ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}
                  >
                    {currentExercise.explanation}
                  </motion.div>
                )}
              </div>

              <div className="bg-[#e0e5ec] p-10 rounded-[50px] shadow-[20px_20px_40px_#a3b1c6,-20px_-20px_40px_#ffffff] border-4 border-white/30">
                <div className="grid grid-cols-1 gap-6">
                  {currentExercise.options.map((option: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => handleOptionSelect(option)}
                      disabled={isCorrect !== null}
                      className={`p-8 rounded-3xl text-2xl font-black transition-all flex items-center justify-between group
                        ${selectedOption === option 
                          ? (isCorrect ? 'bg-green-500 text-white shadow-none' : 'bg-red-500 text-white shadow-none')
                          : 'bg-[#e0e5ec] shadow-[6px_6px_12px_#a3b1c6,-6px_-6px_12px_#ffffff] hover:shadow-[inset_4px_4px_8px_#a3b1c6,inset_-4px_-4px_8px_#ffffff] text-gray-700'
                        }
                      `}
                    >
                      <span>{option}</span>
                      {selectedOption === option && (
                        isCorrect ? <CheckCircle2 size={32} /> : <XCircle size={32} />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
};

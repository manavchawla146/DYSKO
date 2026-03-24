import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExerciseCard } from '../components/ExerciseCard';
import { DyskoMascot } from '../components/DyskoMascot';
import { analyzeDyslexiaType } from '../services/gemini';
import { UserProfile, DyslexiaType } from '../types';
import { useNavigate } from 'react-router-dom';
import { ASSESSMENT_QUESTIONS } from '../constants/assessmentQuestions';

interface AssessmentProps {
  user: UserProfile;
  onComplete: (type: DyslexiaType, detailedResults: any[]) => void;
}

export const Assessment: React.FC<AssessmentProps> = ({ user, onComplete }) => {
  const [step, setStep] = useState(0);
  const [results, setResults] = useState<any[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const navigate = useNavigate();

  const handleExerciseComplete = async (score: number, errors: string[]) => {
    const currentQuestion = ASSESSMENT_QUESTIONS[step];
    const newResults = [
      ...results, 
      { 
        id: currentQuestion.id,
        type: currentQuestion.type, 
        subtype: currentQuestion.subtype,
        score, 
        errors,
        isCorrect: score === 100
      }
    ];
    setResults(newResults);

    if (step < ASSESSMENT_QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      setIsAnalyzing(true);
      // Analyze results with Gemini
      const type = await analyzeDyslexiaType(newResults) as DyslexiaType;
      onComplete(type, newResults);
      navigate('/');
    }
  };

  const progress = ((step + 1) / ASSESSMENT_QUESTIONS.length) * 100;

  return (
    <div className="min-h-screen bg-[#e0e5ec] p-8 flex flex-col items-center justify-center">
      <div className="max-w-4xl w-full">
        {/* Progress Header */}
        <div className="mb-12 flex items-center justify-between bg-[#e0e5ec] p-8 rounded-[40px] shadow-[9px_9px_16px_#a3b1c6,-9px_-9px_16px_#ffffff]">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-[#e0e5ec] rounded-3xl shadow-[inset_6px_6px_12px_#a3b1c6,inset_-6px_-6px_12px_#ffffff] flex items-center justify-center text-green-700 font-black text-3xl">
              {step + 1}
            </div>
            <div>
              <h2 className="text-3xl font-black text-green-900">Jungle Discovery</h2>
              <p className="text-green-700 font-bold">Question {step + 1} of {ASSESSMENT_QUESTIONS.length}</p>
            </div>
          </div>
          <div className="w-64 h-6 bg-[#e0e5ec] rounded-full shadow-[inset_4px_4px_8px_#a3b1c6,inset_-4px_-4px_8px_#ffffff] overflow-hidden p-1">
            <motion.div 
              className="h-full bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {isAnalyzing ? (
            <motion.div 
              key="analyzing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-20 bg-[#e0e5ec] rounded-[50px] shadow-[20px_20px_60px_#a3b1c6,-20px_-20px_60px_#ffffff]"
            >
              <DyskoMascot message="Roar! I'm looking at your jungle map... I'm thinking really hard!" isSpeaking={true} />
              <div className="mt-12 flex justify-center gap-4">
                {[0, 1, 2].map(i => (
                  <motion.div 
                    key={i}
                    animate={{ 
                      scale: [1, 1.5, 1],
                      boxShadow: ["0px 0px 0px rgba(34,197,94,0)", "0px 0px 20px rgba(34,197,94,0.5)", "0px 0px 0px rgba(34,197,94,0)"]
                    }} 
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} 
                    className="w-6 h-6 bg-green-500 rounded-full" 
                  />
                ))}
              </div>
            </motion.div>
          ) : (
            <div key="exercise" className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
              <div className="bg-[#e0e5ec] p-10 rounded-[50px] shadow-[20px_20px_60px_#a3b1c6,-20px_-20px_60px_#ffffff]">
                <DyskoMascot 
                  message={ASSESSMENT_QUESTIONS[step].instructions} 
                  isSpeaking={true} 
                />
              </div>
              <div className="bg-[#e0e5ec] p-4 rounded-[50px] shadow-[20px_20px_60px_#a3b1c6,-20px_-20px_60px_#ffffff]">
                <ExerciseCard 
                  type={ASSESSMENT_QUESTIONS[step].type as any}
                  content={ASSESSMENT_QUESTIONS[step].content}
                  difficulty={ASSESSMENT_QUESTIONS[step].difficulty}
                  onComplete={handleExerciseComplete}
                />
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

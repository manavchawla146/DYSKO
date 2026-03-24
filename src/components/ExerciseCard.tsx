import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, XCircle, Star, ArrowRight, Volume2 } from 'lucide-react';
import { speak } from '../lib/speech';

interface ExerciseProps {
  type: 'phonological' | 'visual' | 'memory' | 'surface' | 'rapidNaming' | 'phonics' | 'reading';
  content: any;
  onComplete: (score: number, errors: string[]) => void;
  difficulty: number;
}

export const ExerciseCard: React.FC<ExerciseProps> = ({ 
  type, 
  content, 
  onComplete,
  difficulty 
}) => {
  const [foundIndices, setFoundIndices] = useState<number[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [startTime] = useState(Date.now());
  const [showSequence, setShowSequence] = useState(true);

  useEffect(() => {
    setFoundIndices([]);
    setSelected(null);
    setIsCorrect(null);
    setErrors([]);
    
    // Speak the instruction/question
    const getInstruction = () => {
      if (type === 'phonics' || type === 'phonological') return `Which letter makes the sound: ${content.sound}?`;
      if (type === 'visual') return `Find all the ${content.target} letters!`;
      if (type === 'memory') return "Remember these jungle items!";
      if (type === 'reading' || type === 'surface' || type === 'rapidNaming') {
        if (content.sentence) return `Read the sentence: ${content.sentence}`;
        if (content.target) return `What is this? ${content.target}`;
        return `Which word is ${content.word}?`;
      }
      return "";
    };
    
    speak(getInstruction());

    if (type === 'memory') {
      setShowSequence(true);
      const timer = setTimeout(() => {
        setShowSequence(false);
        speak("Which one did you see?");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [type, content]);

  const handleSelect = (option: any, idx?: number) => {
    if (isCorrect !== null) return;
    
    if (type === 'visual' && idx !== undefined) {
      if (option === content.target) {
        if (!foundIndices.includes(idx)) {
          const newFound = [...foundIndices, idx];
          setFoundIndices(newFound);
          
          // Check if all targets are found
          const totalTargets = content.grid.filter((c: string) => c === content.target).length;
          if (newFound.length === totalTargets) {
            setIsCorrect(true);
            speak("Roar-some! You found them all!");
            setTimeout(() => {
              onComplete(100, errors);
            }, 1500);
          }
        }
      } else {
        // Wrong choice in visual search
        setErrors(prev => [...prev, option]);
      }
      return;
    }

    const correct = option === content.correct;
    setSelected(option);
    setIsCorrect(correct);

    if (!correct) {
      setErrors(prev => [...prev, option]);
    }

    setTimeout(() => {
      if (correct) {
        speak("Roar-some! Great job!");
        onComplete(100, errors);
      } else {
        speak("Don't worry, try again!");
        setIsCorrect(null);
        setSelected(null);
      }
    }, 1500);
  };

  const renderPhonics = () => (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center gap-4">
        <h3 className="text-2xl font-bold text-green-800 text-center">
          Which letter makes the sound: <span className="text-4xl text-orange-500">"{content.sound}"</span>?
        </h3>
        <button 
          onClick={() => speak(`Which letter makes the sound: ${content.sound}?`)}
          className="p-2 rounded-full bg-yellow-100 text-yellow-600 hover:bg-yellow-200 transition-colors"
        >
          <Volume2 size={20} />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
        {content.options.map((opt: string) => (
          <button
            key={opt}
            onClick={() => handleSelect(opt)}
            className={`p-8 text-6xl font-black rounded-3xl border-b-8 transition-all transform hover:scale-105 ${
              selected === opt
                ? isCorrect
                  ? 'bg-green-400 border-green-600 text-white'
                  : 'bg-red-400 border-red-600 text-white'
                : 'bg-white border-gray-200 text-green-900 hover:bg-green-50'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );

  const renderVisual = () => (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center gap-4">
        <h3 className="text-2xl font-bold text-green-800 text-center">
          {content.grid ? `Find all the "${content.target}" letters!` : `Find the word "${content.target}"!`}
        </h3>
        <button 
          onClick={() => speak(content.grid ? `Find all the ${content.target} letters!` : `Find the word ${content.target}!`)}
          className="p-2 rounded-full bg-yellow-100 text-yellow-600 hover:bg-yellow-200 transition-colors"
        >
          <Volume2 size={20} />
        </button>
      </div>
      {content.grid ? (
        <div className="grid grid-cols-4 gap-2 bg-white p-4 rounded-3xl shadow-inner">
          {content.grid.map((char: string, idx: number) => (
            <button
              key={idx}
              onClick={() => handleSelect(char, idx)}
              className={`w-16 h-16 text-3xl font-bold rounded-xl flex items-center justify-center transition-all ${
                foundIndices.includes(idx)
                  ? 'bg-green-400 text-white scale-90'
                  : 'hover:bg-green-100 text-green-900'
              }`}
            >
              {char}
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 w-full max-w-md">
          {content.options.map((opt: string) => (
            <button
              key={opt}
              onClick={() => handleSelect(opt)}
              className={`p-8 text-2xl font-black rounded-3xl border-b-8 transition-all transform hover:scale-105 ${
                selected === opt
                  ? isCorrect ? 'bg-green-400 border-green-600 text-white' : 'bg-red-400 border-red-600 text-white'
                  : 'bg-white border-gray-200 text-green-900 hover:bg-green-50'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
      {content.grid && (
        <div className="text-green-600 font-bold">
          Found: {foundIndices.length} / {content.grid.filter((c: string) => c === content.target).length}
        </div>
      )}
    </div>
  );

  const renderMemory = () => (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center gap-4">
        <h3 className="text-2xl font-bold text-green-800 text-center">
          {showSequence ? "Remember these jungle items!" : "Which one did you see?"}
        </h3>
        <button 
          onClick={() => speak(showSequence ? "Remember these jungle items!" : "Which one did you see?")}
          className="p-2 rounded-full bg-yellow-100 text-yellow-600 hover:bg-yellow-200 transition-colors"
        >
          <Volume2 size={20} />
        </button>
      </div>
      <div className="flex flex-wrap justify-center gap-4">
        {showSequence ? (
          content.sequence.map((item: string, idx: number) => (
            <motion.div
              key={idx}
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center text-5xl shadow-xl border-4 border-green-100"
            >
              {item}
            </motion.div>
          ))
        ) : (
          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            {content.options.map((opt: string) => (
              <button
                key={opt}
                onClick={() => handleSelect(opt)}
                className={`p-8 text-5xl rounded-3xl border-b-8 transition-all transform hover:scale-105 ${
                  selected === opt
                    ? isCorrect ? 'bg-green-400 border-green-600 text-white' : 'bg-red-400 border-red-600 text-white'
                    : 'bg-white border-gray-200 text-green-900 hover:bg-green-50'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderReading = () => (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center gap-4">
        <h3 className="text-2xl font-bold text-green-800 text-center">
          {content.sentence ? "Read the sentence:" : content.target ? "What is this?" : "Which word is:"} <span className="text-4xl text-orange-500">"{content.word || content.sentence || content.target}"</span>?
        </h3>
        <button 
          onClick={() => speak(content.sentence ? `Read the sentence: ${content.sentence}` : content.target ? `What is this? ${content.target}` : `Which word is ${content.word}?`)}
          className="p-2 rounded-full bg-yellow-100 text-yellow-600 hover:bg-yellow-200 transition-colors"
        >
          <Volume2 size={20} />
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 w-full max-w-md">
        {content.options.map((opt: string) => (
          <button
            key={opt}
            onClick={() => handleSelect(opt)}
            className={`p-6 text-2xl font-bold rounded-2xl border-b-8 transition-all transform hover:scale-105 ${
              selected === opt
                ? isCorrect ? 'bg-green-400 border-green-600 text-white' : 'bg-red-400 border-red-600 text-white'
                : 'bg-white border-gray-200 text-green-900 hover:bg-green-50'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="bg-green-50 p-8 rounded-[40px] shadow-2xl border-4 border-green-200 relative overflow-hidden min-h-[400px] flex items-center justify-center"
    >
      {/* Background Jungle Leaves */}
      <div className="absolute top-0 left-0 w-24 h-24 opacity-10 pointer-events-none">
        <svg viewBox="0 0 100 100" fill="green"><path d="M10,10 Q50,0 90,10 Q100,50 90,90 Q50,100 10,90 Q0,50 10,10" /></svg>
      </div>

      <div className="relative z-10 w-full">
        {(type === 'phonics' || type === 'phonological') && renderPhonics()}
        {type === 'visual' && renderVisual()}
        {type === 'memory' && renderMemory()}
        {(type === 'reading' || type === 'surface' || type === 'rapidNaming') && renderReading()}
      </div>

      <AnimatePresence>
        {isCorrect !== null && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-20"
          >
            {isCorrect ? (
              <div className="text-center">
                <CheckCircle className="w-32 h-32 text-green-500 mx-auto mb-4" />
                <h2 className="text-4xl font-black text-green-600">ROAR-SOME!</h2>
              </div>
            ) : (
              <div className="text-center">
                <XCircle className="w-32 h-32 text-red-500 mx-auto mb-4" />
                <h2 className="text-4xl font-black text-red-600">TRY AGAIN!</h2>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

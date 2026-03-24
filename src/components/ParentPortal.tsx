import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { ProgressLog, UserProfile } from '../types';
import { TrendingUp, Award, BookOpen, Lightbulb, Activity, RefreshCcw, ChevronLeft, FileText, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { generateParentReport } from '../services/gemini';

interface ParentPortalProps {
  user: UserProfile;
  progressLogs: ProgressLog[];
}

export const ParentPortal: React.FC<ParentPortalProps> = ({ user, progressLogs }) => {
  const navigate = useNavigate();
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const handleReset = () => {
    localStorage.removeItem('dysko_user');
    localStorage.removeItem('dysko_profile');
    localStorage.removeItem('dysko_logs');
    window.location.href = '/';
  };

  const fetchReport = async () => {
    setIsGenerating(true);
    try {
      const report = await generateParentReport(
        progressLogs, 
        user.dyslexiaType, 
        user.detailedAssessmentResults
      );
      setAiReport(report);
    } catch (error) {
      console.error("Failed to generate report:", error);
      setAiReport("<p class='text-red-500 font-bold'>Oops! Dysko had a little trouble writing the report. Please try again later.</p>");
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if ((progressLogs.length > 0 || user.detailedAssessmentResults?.length) && !aiReport) {
      fetchReport();
    }
  }, [progressLogs, user.dyslexiaType, user.detailedAssessmentResults]);

  const chartData = progressLogs.map(log => ({
    date: new Date(log.timestamp).toLocaleDateString(),
    score: log.score,
    time: log.timeTaken
  }));

  const typeData = [
    { name: 'Phonics', value: progressLogs.filter(l => l.type === 'phonological').length },
    { name: 'Visual', value: progressLogs.filter(l => l.type === 'visual').length },
    { name: 'Memory', value: progressLogs.filter(l => l.type === 'memory').length },
    { name: 'Surface', value: progressLogs.filter(l => l.type === 'surface').length },
  ];

  const assessmentSummary = user.detailedAssessmentResults?.reduce((acc: any, curr: any) => {
    if (!acc[curr.type]) acc[curr.type] = { total: 0, correct: 0 };
    acc[curr.type].total++;
    if (curr.isCorrect) acc[curr.type].correct++;
    return acc;
  }, {});

  return (
    <div className="max-w-6xl mx-auto p-8 bg-[#e0e5ec] min-h-screen">
      <header className="mb-12 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/')}
            className="p-4 rounded-2xl bg-[#e0e5ec] shadow-[6px_6px_12px_#a3b1c6,-6px_-6px_12px_#ffffff] hover:shadow-[inset_4px_4px_8px_#a3b1c6,inset_-4px_-4px_8px_#ffffff] text-gray-600 transition-all"
          >
            <ChevronLeft size={24} />
          </button>
          <div>
            <h1 className="text-4xl font-black text-green-900 mb-2">Parent Portal</h1>
            <p className="text-green-700 font-bold">Tracking {user.name}'s Jungle Adventure</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="bg-[#e0e5ec] p-6 rounded-3xl shadow-[9px_9px_16px_#a3b1c6,-9px_-9px_16px_#ffffff] border-2 border-green-100">
            <span className="text-xs font-black text-green-800 uppercase tracking-widest block mb-1">Identified Area</span>
            <h2 className="text-2xl font-black text-green-600 capitalize">{user.dyslexiaType || 'Analyzing...'}</h2>
          </div>
          <button 
            onClick={() => setShowResetConfirm(true)}
            className="p-4 rounded-2xl bg-[#e0e5ec] shadow-[6px_6px_12px_#a3b1c6,-6px_-6px_12px_#ffffff] text-red-500 hover:text-red-600 transition-all"
          >
            <RefreshCcw size={24} />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {showResetConfirm && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4"
          >
            <div className="bg-[#e0e5ec] p-10 rounded-[40px] shadow-[20px_20px_60px_#a3b1c6,-20px_-20px_60px_#ffffff] max-w-md w-full text-center">
              <h2 className="text-3xl font-black text-red-600 mb-4">Reset Adventure?</h2>
              <p className="text-gray-600 mb-8 font-bold">This will clear all progress and logs. This cannot be undone!</p>
              <div className="flex gap-4">
                <button 
                  onClick={handleReset}
                  className="flex-1 bg-red-500 text-white py-4 rounded-2xl font-black shadow-lg hover:bg-red-600 transition-all"
                >
                  Yes, Reset
                </button>
                <button 
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 bg-white text-gray-700 py-4 rounded-2xl font-black shadow-md hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-12">
        <div className="bg-[#e0e5ec] p-8 rounded-[40px] shadow-[15px_15px_30px_#a3b1c6,-15px_-15px_30px_#ffffff] lg:col-span-2">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-blue-100 p-4 rounded-2xl shadow-inner"><TrendingUp className="text-blue-600" /></div>
            <h3 className="text-2xl font-black text-gray-800">Learning Progress</h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#a3b1c6" />
                <XAxis dataKey="date" hide />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#e0e5ec', borderRadius: '20px', border: 'none', boxShadow: '5px 5px 10px #a3b1c6' }}
                />
                <Line type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={6} dot={{ r: 8, fill: '#3B82F6', stroke: '#fff', strokeWidth: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#e0e5ec] p-8 rounded-[40px] shadow-[15px_15px_30px_#a3b1c6,-15px_-15px_30px_#ffffff]">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-purple-100 p-4 rounded-2xl shadow-inner"><Award className="text-purple-600" /></div>
            <h3 className="text-2xl font-black text-gray-800">Assessment Score</h3>
          </div>
          <div className="space-y-6">
            {assessmentSummary && Object.entries(assessmentSummary).map(([type, data]: [string, any]) => (
              <div key={type} className="space-y-2">
                <div className="flex justify-between text-sm font-black text-gray-600 uppercase tracking-wider">
                  <span>{type}</span>
                  <span>{data.correct}/{data.total}</span>
                </div>
                <div className="w-full h-4 bg-[#e0e5ec] rounded-full shadow-[inset_2px_2px_5px_#a3b1c6,inset_-2px_-2px_5px_#ffffff] p-1">
                  <div 
                    className="h-full bg-purple-500 rounded-full"
                    style={{ width: `${(data.correct / data.total) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
        <div className="bg-[#e0e5ec] p-8 rounded-[40px] shadow-[15px_15px_30px_#a3b1c6,-15px_-15px_30px_#ffffff]">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-green-100 p-4 rounded-2xl shadow-inner"><Activity className="text-green-600" /></div>
            <h3 className="text-2xl font-black text-gray-800">Activity Mix</h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#4b5563', fontWeight: 'bold' }} />
                <Bar dataKey="value" fill="#10B981" radius={[15, 15, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#e0e5ec] p-8 rounded-[40px] shadow-[15px_15px_30px_#a3b1c6,-15px_-15px_30px_#ffffff]">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-yellow-100 p-4 rounded-2xl shadow-inner"><Lightbulb className="text-yellow-600" /></div>
            <h3 className="text-2xl font-black text-gray-800">Quick Tips</h3>
          </div>
          <div className="space-y-4">
            <div className="p-4 bg-white/50 rounded-2xl border border-white/50 text-gray-700 font-medium">
              🦁 Use multi-sensory tools like sand or clay to practice letters.
            </div>
            <div className="p-4 bg-white/50 rounded-2xl border border-white/50 text-gray-700 font-medium">
              🦁 Read aloud with your child for 15 minutes every day.
            </div>
            <div className="p-4 bg-white/50 rounded-2xl border border-white/50 text-gray-700 font-medium">
              🦁 Focus on phonics sounds rather than just letter names.
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#e0e5ec] p-10 rounded-[50px] shadow-[20px_20px_60px_#a3b1c6,-20px_-20px_60px_#ffffff] border-4 border-white/50">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-3xl font-black text-green-900 flex items-center gap-4">
            <FileText className="w-10 h-10 text-green-600" /> 
            AI Discovery Report
          </h3>
          <button 
            onClick={fetchReport}
            disabled={isGenerating}
            className="p-4 rounded-2xl bg-[#e0e5ec] shadow-[6px_6px_12px_#a3b1c6,-6px_-6px_12px_#ffffff] hover:shadow-[inset_4px_4px_8px_#a3b1c6,inset_-4px_-4px_8px_#ffffff] text-green-600 transition-all disabled:opacity-50"
          >
            <RefreshCcw size={24} className={isGenerating ? 'animate-spin' : ''} />
          </button>
        </div>

        {isGenerating ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 size={64} className="text-green-500 animate-spin mb-4" />
            <p className="text-green-800 font-black text-xl">Dysko is writing a roar-some report...</p>
          </div>
        ) : aiReport ? (
          <div className="prose prose-green max-w-none">
            <div 
              className="text-gray-800 text-lg leading-relaxed space-y-6"
              dangerouslySetInnerHTML={{ __html: aiReport }}
            />
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-500 font-bold text-xl">Complete some exercises to generate a detailed AI report!</p>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { UserProfile, ProgressLog } from './types';
import { Home } from './pages/Home';
import { Assessment } from './pages/Assessment';
import { JungleAdventure } from './pages/JungleAdventure';
import { ParentPortal } from './components/ParentPortal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { motion } from 'motion/react';
import { LogIn, TreePine, Leaf, Bird } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<{ uid: string; displayName: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [progressLogs, setProgressLogs] = useState<ProgressLog[]>([]);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = () => {
    const dummyUser = { uid: 'demo-user-123', displayName: 'Explorer' };
    const dummyProfile: UserProfile = {
      uid: dummyUser.uid,
      name: dummyUser.displayName,
      role: 'student',
      dyslexiaType: 'none',
      currentLevel: 0,
      xp: 0,
      streak: 0,
      lastActive: new Date().toISOString(),
      difficultyFactor: 1.0
    };

    setUser(dummyUser);
    setProfile(dummyProfile);
    setLoading(false);
  };

  const handleUpdateProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
  };

  const handleAddLog = (log: ProgressLog) => {
    const newLogs = [log, ...progressLogs];
    setProgressLogs(newLogs);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-green-50 flex flex-col items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full"
        />
        <p className="mt-4 text-green-800 font-black text-xl animate-pulse">Entering the Jungle...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-green-50 flex flex-col items-center justify-center p-8 text-center">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none overflow-hidden">
          <TreePine className="absolute top-10 left-10 w-32 h-32" />
          <Leaf className="absolute bottom-10 right-10 w-32 h-32" />
          <Bird className="absolute top-1/2 left-1/4 w-16 h-16" />
        </div>
        
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white p-12 rounded-[50px] shadow-2xl border-4 border-green-200 max-w-md w-full relative z-10"
        >
          <div className="w-32 h-32 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
            <TreePine size={64} className="text-green-600" />
          </div>
          <h1 className="text-4xl font-black text-green-900 mb-4">Dysko Jungle</h1>
          <p className="text-green-700 text-lg mb-8 leading-relaxed">
            Join Dysko on a roar-some adventure to master reading and writing!
          </p>
          <button
            onClick={handleLogin}
            className="w-full bg-green-500 hover:bg-green-600 text-white p-6 rounded-3xl font-black text-xl shadow-lg transition-all transform hover:scale-105 flex items-center justify-center gap-4 border-b-8 border-green-700"
          >
            <LogIn size={28} />
            START ADVENTURE
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route 
            path="/" 
            element={
              profile?.currentLevel === 0 
                ? <Navigate to="/assessment" /> 
                : <Home user={profile!} onStartExercise={() => {}} />
            } 
          />
          <Route 
            path="/assessment" 
            element={
              <Assessment 
                user={profile!} 
                onComplete={(type, detailedResults) => {
                  const updated = { 
                    ...profile!, 
                    dyslexiaType: type, 
                    detailedAssessmentResults: detailedResults,
                    currentLevel: 1 
                  };
                  handleUpdateProfile(updated);
                }} 
              />
            } 
          />
          <Route 
            path="/adventure/:levelId" 
            element={
              <JungleAdventure 
                user={profile!} 
                onUpdateProfile={handleUpdateProfile}
                onAddLog={handleAddLog}
              />
            } 
          />
          <Route 
            path="/adventure" 
            element={<Navigate to="/" />} 
          />
          <Route 
            path="/parent" 
            element={<ParentPortal user={profile!} progressLogs={progressLogs} />} 
          />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
};

export default App;

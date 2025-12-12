import React, { useState, useEffect, useRef } from 'react';
import { AppState, AppStage, SavedMission, INITIAL_SCORE, POINTS_PROFILE, POINTS_CV, POINTS_MISSION_COMPLETE } from './types';
import { runAnalyst, runStrategist, runTailleur } from './services/geminiService';
import ComicButton from './components/ComicButton';
import HeroPanel from './components/HeroPanel';
import AnalystView from './components/AnalystView';
import StrategyView from './components/StrategyView';
import ProcessingView from './components/ProcessingView';
import VaultView from './components/VaultView';
import TailleurChat from './components/TailleurChat';
import ComicLogo from './components/ComicLogo';
import { Shield, Briefcase, Zap, FileText, Copy, Check, Save, Archive, Edit3, Undo, Redo, Skull, Package } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    stage: AppStage.PROFILE,
    score: INITIAL_SCORE,
    profile: { name: '', currentTitle: '' },
    cvContent: '',
    jdContent: '',
    analysis: null,
    strategy: null,
    tailoredCV: null,
    processingStep: 0,
    savedMissions: [],
    cvHistory: [],
    historyIndex: -1,
  });

  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);

  // Load persistence
  useEffect(() => {
    const savedScore = localStorage.getItem('hero_score');
    const savedMissions = localStorage.getItem('hero_missions');
    const savedProfile = localStorage.getItem('hero_profile');
    
    if (savedScore) {
        setState(prev => ({ ...prev, score: parseInt(savedScore, 10) }));
    }
    if (savedMissions) {
        setState(prev => ({ ...prev, savedMissions: JSON.parse(savedMissions) }));
    }
    if (savedProfile) {
        setState(prev => ({ ...prev, profile: JSON.parse(savedProfile), stage: AppStage.CV_UPLOAD }));
    }
  }, []);

  // Save score persistence
  useEffect(() => {
    localStorage.setItem('hero_score', state.score.toString());
  }, [state.score]);

  const triggerLevelUp = (points: number) => {
    setState(prev => ({ ...prev, score: prev.score + points }));
    setShowLevelUp(true);
    setTimeout(() => setShowLevelUp(false), 2000);
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (state.profile.name && state.profile.currentTitle) {
      localStorage.setItem('hero_profile', JSON.stringify(state.profile));
      triggerLevelUp(POINTS_PROFILE);
      setState(prev => ({ ...prev, stage: AppStage.CV_UPLOAD }));
    }
  };

  const handleCVSubmit = () => {
    if (state.cvContent.length > 50) {
      triggerLevelUp(POINTS_CV);
      setState(prev => ({ ...prev, stage: AppStage.JOB_MISSION }));
    }
  };

  const startMission = async () => {
    if (!state.jdContent) return;

    setState(prev => ({ ...prev, stage: AppStage.PROCESSING, processingStep: 0 }));

    try {
      // Step 1: Analyst
      const analysis = await runAnalyst(state.cvContent, state.jdContent);
      setState(prev => ({ ...prev, analysis, processingStep: 1 }));

      // Step 2: Strategist
      const strategy = await runStrategist(analysis, state.cvContent);
      setState(prev => ({ ...prev, strategy, processingStep: 2 }));

      // Step 3: Tailleur
      const tailoredCV = await runTailleur(state.cvContent, state.jdContent, strategy);
      
      triggerLevelUp(POINTS_MISSION_COMPLETE);
      
      // Initialize History: [Original Input, First Draft]
      const newHistory = [state.cvContent, tailoredCV];

      setState(prev => ({ 
        ...prev, 
        tailoredCV, 
        stage: AppStage.RESULTS,
        processingStep: 3,
        cvHistory: newHistory,
        historyIndex: 1
      }));

    } catch (error) {
      console.error(error);
      setState(prev => ({ 
        ...prev, 
        stage: AppStage.JOB_MISSION,
        processingStep: 0 
      }));
      alert("Mission Failed: The villains jammed our comms (API Error). Try again.");
    }
  };

  const copyToClipboard = () => {
    if (state.tailoredCV) {
      navigator.clipboard.writeText(state.tailoredCV);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const saveToVault = () => {
    if (!state.analysis || !state.strategy || !state.tailoredCV) return;
    
    const newMission: SavedMission = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        jobTitle: state.analysis.jobTitle,
        companyName: state.analysis.companyName,
        analysis: state.analysis,
        strategy: state.strategy,
        tailoredCV: state.tailoredCV
    };

    const updatedMissions = [newMission, ...state.savedMissions];
    setState(prev => ({ ...prev, savedMissions: updatedMissions }));
    localStorage.setItem('hero_missions', JSON.stringify(updatedMissions));
    
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const deleteFromVault = (id: string) => {
    const updatedMissions = state.savedMissions.filter(m => m.id !== id);
    setState(prev => ({ ...prev, savedMissions: updatedMissions }));
    localStorage.setItem('hero_missions', JSON.stringify(updatedMissions));
  };

  const loadFromVault = (mission: SavedMission) => {
    setState(prev => ({
        ...prev,
        stage: AppStage.RESULTS,
        analysis: mission.analysis,
        strategy: mission.strategy,
        tailoredCV: mission.tailoredCV,
        cvHistory: [mission.tailoredCV],
        historyIndex: 0
    }));
  };

  const resetMission = () => {
    setState(prev => ({
        ...prev,
        stage: AppStage.JOB_MISSION,
        analysis: null,
        strategy: null,
        tailoredCV: null,
        jdContent: '',
        cvHistory: [],
        historyIndex: -1
    }));
  };

  const navigateToVault = () => {
      setState(prev => ({ ...prev, stage: AppStage.VAULT }));
  };

  const navigateToMission = () => {
      setState(prev => ({ ...prev, stage: AppStage.JOB_MISSION }));
  };

  const updateTailoredCV = (newCV: string) => {
    setState(prev => {
        const currentHistory = prev.cvHistory.slice(0, prev.historyIndex + 1);
        const nextHistory = [...currentHistory, newCV];
        return {
            ...prev,
            tailoredCV: newCV,
            cvHistory: nextHistory,
            historyIndex: nextHistory.length - 1
        };
    });
  };

  const handleUndo = () => {
    if (state.historyIndex > 0) {
        setState(prev => {
            const newIndex = prev.historyIndex - 1;
            return {
                ...prev,
                historyIndex: newIndex,
                tailoredCV: prev.cvHistory[newIndex]
            };
        });
    }
  };

  const handleRedo = () => {
    if (state.historyIndex < state.cvHistory.length - 1) {
        setState(prev => {
            const newIndex = prev.historyIndex + 1;
            return {
                ...prev,
                historyIndex: newIndex,
                tailoredCV: prev.cvHistory[newIndex]
            };
        });
    }
  };

  return (
    <div className="min-h-screen pb-12 relative text-gray-900 overflow-hidden">
      
      {/* 
        HEADER
      */}
      <header className="bg-black/85 backdrop-blur-sm text-white px-4 h-24 border-b-4 border-black sticky top-0 z-50 shadow-2xl flex items-start pt-4">
        <div className="w-full max-w-6xl mx-auto flex justify-between items-center h-full relative">
            
            {/* Left: Brand */}
            <div className="flex items-center gap-2 cursor-pointer z-10 w-1/3" onClick={navigateToMission}>
                <div className="bg-fab-pink/20 p-2 rounded-full border border-fab-pink/50">
                    <Zap className="w-5 h-5 text-fab-pink fill-current" />
                </div>
                <h1 className="font-bangers text-3xl italic tracking-wider">
                    <span className="text-white">FAB-</span><span className="text-fab-pink">JOB</span>
                </h1>
            </div>

            {/* 
               CENTER LOGO: Absolute Centered and Overlapping
            */}
            <div className="absolute left-1/2 top-4 transform -translate-x-1/2 z-[60]">
                 <div className="relative group">
                    <div className="absolute inset-0 bg-black rounded-full blur-md opacity-50 scale-90"></div>
                    <ComicLogo className="h-64 w-auto drop-shadow-2xl hover:scale-105 transition-transform duration-300" />
                 </div>
            </div>
            
            {/* Right: Stats */}
            <div className="flex items-center justify-end gap-3 z-10 w-1/3">
                 <div className="hidden md:flex flex-col items-end mr-2">
                    <span className="text-[10px] font-bold text-fab-cyan uppercase tracking-widest">Agent</span>
                    <span className="font-bangers text-xl text-white">{state.profile.name || "Recruit"}</span>
                 </div>
                 
                 <button 
                    onClick={navigateToVault}
                    className="p-2 border-2 border-fab-cyan rounded bg-transparent hover:bg-fab-cyan/20 transition-colors"
                >
                    <Package className="w-6 h-6 text-fab-cyan" />
                </button>

                 <div className="bg-black/80 px-4 py-1 rounded-full border-2 border-fab-yellow shadow-[0_0_15px_rgba(253,224,71,0.3)] flex items-center gap-2">
                    <Zap className="w-4 h-4 text-fab-yellow fill-current" />
                    <span className="font-bangers text-xl text-fab-yellow">{state.score} PTS</span>
                 </div>
            </div>
        </div>
      </header>

      {/* Level Up Notification */}
      {showLevelUp && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none animate-bounce">
            <div className="bg-fab-lime border-4 border-black p-6 transform rotate-3 shadow-comic">
                <h2 className="text-5xl font-bangers text-black">FABULOUS!</h2>
                <p className="text-center font-bold text-xl">+ POINTS</p>
            </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="max-w-3xl mx-auto mt-40 px-4 pb-20 relative z-10">
        
        {/* Stage 1: Profile (Welcome Legend Card) */}
        {state.stage === AppStage.PROFILE && (
          <div className="animate-fade-in-up">
            <HeroPanel variant="halftone">
                <div className="text-center mb-8">
                    {/* Dark text for white background */}
                    <h2 className="text-5xl font-bangers text-black uppercase tracking-wide drop-shadow-sm">
                      Welcome, Legend!
                    </h2>
                </div>
                
                <form onSubmit={handleProfileSubmit} className="space-y-8 max-w-lg mx-auto">
                    <div className="space-y-2">
                        <label className="block font-bangers text-xl text-black uppercase tracking-wider ml-1 drop-shadow-sm">
                          Hero Alias
                        </label>
                        <input 
                            type="text" 
                            className="w-full bg-[#2a2a2a] text-white border-2 border-black p-4 text-lg font-bold rounded shadow-inner focus:outline-none focus:border-fab-cyan focus:ring-1 focus:ring-fab-cyan placeholder-gray-500"
                            placeholder="e.g. The Code Wizard"
                            value={state.profile.name}
                            onChange={(e) => setState(prev => ({...prev, profile: {...prev.profile, name: e.target.value}}))}
                            required
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <label className="block font-bangers text-xl text-black uppercase tracking-wider ml-1 drop-shadow-sm">
                          Current Cover
                        </label>
                        <input 
                            type="text" 
                            className="w-full bg-[#2a2a2a] text-white border-2 border-black p-4 text-lg font-bold rounded shadow-inner focus:outline-none focus:border-fab-pink focus:ring-1 focus:ring-fab-pink placeholder-gray-500"
                            placeholder="e.g. Junior Dev"
                            value={state.profile.currentTitle}
                            onChange={(e) => setState(prev => ({...prev, profile: {...prev.profile, currentTitle: e.target.value}}))}
                            required
                        />
                    </div>
                    
                    <div className="pt-4">
                        <ComicButton onClick={() => {}} className="w-full shadow-lg text-2xl py-4" variant="primary">
                            Create Identity (+10 XP)
                        </ComicButton>
                    </div>
                </form>
            </HeroPanel>
          </div>
        )}

        {/* Stage 2: CV Upload */}
        {state.stage === AppStage.CV_UPLOAD && (
            <div className="animate-fade-in-up">
                <HeroPanel title="Load Your Weapon" variant="halftone">
                    <div className="text-center mb-6 text-black">
                        <div className="bg-fab-cyan w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-black shadow-comic">
                            <FileText className="w-10 h-10 text-black" />
                        </div>
                        <h2 className="text-3xl font-bangers drop-shadow-md">Your Arsenal (CV)</h2>
                        <p className="text-gray-700 font-bold drop-shadow-sm">Paste your boring old CV here. We'll make it fabulous.</p>
                    </div>
                    <textarea 
                        className="w-full h-64 border-4 border-black p-4 font-mono text-sm bg-[#2a2a2a] text-fab-cyan focus:shadow-neon-cyan transition-shadow resize-none rounded shadow-inner placeholder-gray-500"
                        placeholder="Paste your resume content here..."
                        value={state.cvContent}
                        onChange={(e) => setState(prev => ({...prev, cvContent: e.target.value}))}
                    />
                    <div className="mt-6 text-center">
                        <ComicButton 
                            onClick={handleCVSubmit} 
                            disabled={state.cvContent.length < 50}
                        >
                            Upload Arsenal (+10 XP)
                        </ComicButton>
                    </div>
                </HeroPanel>
            </div>
        )}

        {/* Stage 3: Job Mission */}
        {state.stage === AppStage.JOB_MISSION && (
             <div className="animate-fade-in-up">
                 <HeroPanel title="The Target" variant="halftone">
                    <div className="text-center mb-6 text-black">
                        <div className="bg-fab-pink w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-black shadow-comic animate-bounce">
                            <Skull className="w-10 h-10 text-white" />
                        </div>
                        <h2 className="text-3xl font-bangers drop-shadow-md">Target Acquired</h2>
                        <p className="text-gray-700 font-bold drop-shadow-sm">Paste the Job Description. Let's find a bloody job!</p>
                    </div>
                    <textarea 
                        className="w-full h-48 border-4 border-black p-4 font-mono text-sm bg-[#2a2a2a] text-fab-pink focus:shadow-neon-pink transition-shadow resize-none rounded shadow-inner placeholder-gray-500"
                        placeholder="Paste Job Description here..."
                        value={state.jdContent}
                        onChange={(e) => setState(prev => ({...prev, jdContent: e.target.value}))}
                    />
                    <div className="mt-6 text-center">
                        <ComicButton 
                            onClick={startMission} 
                            disabled={state.jdContent.length < 20}
                            variant="secondary"
                            className="animate-pulse"
                        >
                            <span className="flex items-center gap-2 justify-center">
                                <Zap className="w-6 h-6" />
                                UNLEASH THE FABULOUS
                            </span>
                        </ComicButton>
                    </div>
                 </HeroPanel>
             </div>
        )}

        {/* Stage 4: Processing */}
        {state.stage === AppStage.PROCESSING && (
            <ProcessingView currentStep={state.processingStep} />
        )}

        {/* Stage 5: Results */}
        {state.stage === AppStage.RESULTS && state.analysis && state.strategy && state.tailoredCV && (
            <div className="space-y-8 animate-fade-in">
                
                {/* Navigation / Header for Results */}
                <div className="flex justify-between items-end border-b-4 border-black pb-4 mb-8 bg-white p-4 shadow-comic transform rotate-1">
                    <div>
                        <h2 className="text-4xl font-bangers text-fab-pink drop-shadow-sm">Mission Report</h2>
                        <p className="font-bold text-gray-800">Target: {state.analysis.jobTitle} at {state.analysis.companyName}</p>
                    </div>
                    <button 
                        onClick={resetMission}
                        className="text-sm font-bold uppercase underline hover:text-fab-purple"
                    >
                        New Target
                    </button>
                </div>

                <AnalystView data={state.analysis} />
                
                <StrategyView data={state.strategy} />

                <HeroPanel title="The Masterpiece">
                    <div className="relative">
                        {/* Editor Controls Overlay */}
                        <div className="absolute top-2 right-2 flex gap-2 z-10">
                            {/* Always visible Undo/Redo - dimmed if disabled */}
                            <button 
                                onClick={handleUndo} 
                                disabled={state.historyIndex <= 0}
                                className="bg-fab-cyan text-black p-2 rounded border-2 border-black shadow-sm hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                title="Undo"
                            >
                                <Undo className="w-5 h-5" />
                            </button>
                            
                            <button 
                                onClick={handleRedo}
                                disabled={state.historyIndex >= state.cvHistory.length - 1} 
                                className="bg-fab-cyan text-black p-2 rounded border-2 border-black shadow-sm hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                title="Redo"
                            >
                                <Redo className="w-5 h-5" />
                            </button>
                            
                             <div className="bg-fab-lime text-black text-xs font-bold px-3 py-1 rounded border-2 border-black flex items-center gap-1 shadow-sm">
                                <Edit3 className="w-3 h-3" /> 
                                {state.historyIndex === 0 ? 'Original CV' : 'Tailored CV'}
                            </div>
                        </div>

                        <textarea 
                            className="w-full h-[600px] bg-gray-900 text-gray-100 p-6 rounded-lg font-mono text-sm shadow-inner border-4 border-black focus:border-fab-pink focus:outline-none resize-y"
                            value={state.tailoredCV}
                            onChange={(e) => updateTailoredCV(e.target.value)}
                        />
                    </div>
                    
                    {/* History Indicator */}
                    <div className="flex justify-center mt-4 gap-2">
                        {state.cvHistory.map((_, idx) => (
                            <div 
                                key={idx} 
                                className={`h-2 rounded-full transition-all border border-black ${idx === state.historyIndex ? 'w-8 bg-fab-pink' : 'w-2 bg-gray-300'}`}
                            />
                        ))}
                    </div>

                    <div className="mt-8 flex gap-4 justify-center">
                        <ComicButton onClick={copyToClipboard} variant="secondary">
                            <span className="flex items-center gap-2 transition-all">
                                {copied ? <Check className="w-5 h-5 animate-bounce"/> : <Copy className="w-5 h-5"/>}
                                {copied ? 'Copied!' : 'Copy Markdown'}
                            </span>
                        </ComicButton>
                        <ComicButton onClick={saveToVault} variant="primary">
                            <span className="flex items-center gap-2 transition-all">
                                {saved ? <Check className="w-5 h-5 animate-bounce"/> : <Save className="w-5 h-5"/>}
                                {saved ? 'Saved!' : 'Save to Vault'}
                            </span>
                        </ComicButton>
                    </div>
                </HeroPanel>

                <TailleurChat 
                    currentCV={state.tailoredCV}
                    analysis={state.analysis}
                    strategy={state.strategy}
                    onUpdateCV={updateTailoredCV}
                />
            </div>
        )}

        {/* Stage 6: Vault */}
        {state.stage === AppStage.VAULT && (
             <VaultView 
                missions={state.savedMissions} 
                onLoad={loadFromVault} 
                onDelete={deleteFromVault} 
             />
        )}

      </main>

      <footer className="mt-20 py-8 text-center bg-black/80 text-white border-t-4 border-black backdrop-blur-sm">
        <p className="font-bangers text-xl tracking-widest text-fab-cyan">FAB-JOB © {new Date().getFullYear()}</p>
        <p className="text-xs font-mono text-gray-400 mt-2">Find a Bloody Job. Defeat Dr. Unemployment.</p>
      </footer>
    </div>
  );
};

export default App;
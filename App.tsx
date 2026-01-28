import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar.tsx';
import { Dashboard } from './components/Dashboard.tsx';
import { BehavioralLog } from './components/BehavioralLog.tsx';
import { ClinicalNotes } from './components/ClinicalNotes.tsx';
import { PECSBoard } from './components/PECSBoard.tsx';
import { AIAssistant } from './components/AIAssistant.tsx';
import { VoiceConsultation } from './components/VoiceConsultation.tsx';

enum View {
  Dashboard = 'dashboard',
  Behavioral = 'behavioral',
  Notes = 'notes',
  Communication = 'communication',
  AI = 'ai',
  Consultation = 'consultation'
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.Dashboard);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // Simulation d'une initialisation de données cliniques
    const timer = setTimeout(() => setIsInitializing(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const renderView = () => {
    switch (currentView) {
      case View.Dashboard:
        return <Dashboard />;
      case View.Behavioral:
        return <BehavioralLog />;
      case View.Notes:
        return <ClinicalNotes />;
      case View.Communication:
        return <PECSBoard />;
      case View.AI:
        return <AIAssistant />;
      case View.Consultation:
        return <VoiceConsultation />;
      default:
        return <Dashboard />;
    }
  };

  if (isInitializing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white">
        <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center text-3xl animate-bounce mb-6 shadow-2xl shadow-indigo-500/20">
          ♾️
        </div>
        <h1 className="text-2xl font-black tracking-tighter mb-2">AutiCare Pro</h1>
        <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden">
          <div className="w-full h-full bg-indigo-500 origin-left animate-[loading_1.5s_ease-in-out_infinite]"></div>
        </div>
        <style>{`
          @keyframes loading {
            0% { transform: scaleX(0); }
            50% { transform: scaleX(0.5); }
            100% { transform: scaleX(1); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 selection:bg-indigo-100 selection:text-indigo-900">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      
      <main className="flex-1 lg:ml-64 p-4 md:p-8 pb-32 md:pb-8 transition-all duration-300">
        <div className="max-w-6xl mx-auto">
          <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="animate-in fade-in slide-in-from-left-4 duration-500">
              <div className="flex items-center space-x-2 mb-1">
                <span className="px-2 py-0.5 bg-indigo-600 text-[10px] text-white font-black rounded-md uppercase tracking-widest">Clinique Privée</span>
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">• Mise à jour: Aujourd'hui</span>
              </div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-1">
                {currentView === View.Dashboard && "Tableau de Bord"}
                {currentView === View.Behavioral && "Suivi Comportemental"}
                {currentView === View.Notes && "Dossier Clinique"}
                {currentView === View.Communication && "Outils AAC/PECS"}
                {currentView === View.AI && "Expertise Assistée par IA"}
                {currentView === View.Consultation && "Consultation Live"}
              </h1>
              <p className="text-slate-500 font-medium">Monitoring du patient Léo Martin</p>
            </div>
            
            <div className="flex items-center space-x-3 md:space-x-4 animate-in fade-in slide-in-from-right-4 duration-500">
               <button 
                 onClick={() => setCurrentView(View.AI)}
                 className="hidden md:flex bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-2xl hover:bg-slate-50 transition shadow-sm font-bold text-sm items-center space-x-2"
               >
                 <span>✨</span>
                 <span>Besoin d'aide ?</span>
               </button>
               
               <button 
                 onClick={() => setCurrentView(View.Consultation)}
                 className="bg-indigo-600 text-white px-5 py-2.5 rounded-2xl hover:bg-indigo-700 transition shadow-xl shadow-indigo-100 font-bold text-sm flex items-center space-x-2"
               >
                 <span className="text-lg">🎙️</span>
                 <span className="hidden sm:inline">Consultation Directe</span>
                 <span className="sm:hidden">Live</span>
               </button>
               
               <div className="h-10 w-[1px] bg-slate-200 mx-2 hidden md:block"></div>
               
               <div className="flex items-center space-x-3">
                 <img 
                   src="https://picsum.photos/seed/doc/80/80" 
                   alt="User" 
                   className="w-10 h-10 rounded-2xl border-2 border-white shadow-md hover:rotate-3 transition-transform cursor-pointer"
                 />
               </div>
            </div>
          </header>
          
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            {renderView()}
          </div>
        </div>
      </main>
      
      {/* Background Decorative Elements */}
      <div className="fixed top-0 right-0 -z-10 w-1/3 h-1/3 bg-indigo-50/50 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-0 left-0 -z-10 w-1/4 h-1/4 bg-emerald-50/50 rounded-full blur-[100px] pointer-events-none"></div>
    </div>
  );
};

export default App;
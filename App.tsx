
import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { BehavioralLog } from './components/BehavioralLog';
import { ClinicalNotes } from './components/ClinicalNotes';
import { PECSBoard } from './components/PECSBoard';
import { AIAssistant } from './components/AIAssistant';
import { VoiceConsultation } from './components/VoiceConsultation';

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

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <main className="flex-1 lg:ml-64 p-4 md:p-8 pb-24 md:pb-8">
        <div className="max-w-6xl mx-auto">
          <header className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-800 tracking-tight">AutiCare Pro</h1>
              <p className="text-slate-500 font-medium">Plateforme de suivi personnalisé</p>
            </div>
            <div className="flex items-center space-x-4">
               <button 
                 onClick={() => setCurrentView(View.Consultation)}
                 className="bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700 transition shadow-lg font-bold text-sm flex items-center space-x-2"
               >
                 <span className="text-lg">🎙️</span>
                 <span>Consultation Live</span>
               </button>
               <img 
                 src="https://picsum.photos/seed/user/40/40" 
                 alt="User" 
                 className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
               />
            </div>
          </header>
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;

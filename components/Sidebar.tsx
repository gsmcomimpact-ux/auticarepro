
import React from 'react';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: any) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  const navItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: '📊' },
    { id: 'behavioral', label: 'Suivi Comportement', icon: '📈' },
    { id: 'notes', label: 'Notes Cliniques', icon: '📝' },
    { id: 'communication', label: 'Outils PECS/AAC', icon: '🧩' },
    { id: 'consultation', label: 'Consultation Audio', icon: '🎙️' },
    { id: 'ai', label: 'Assistant IA Expert', icon: '✨' },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-200 fixed h-full p-6 z-40">
        <div className="flex items-center space-x-3 mb-10 cursor-pointer" onClick={() => onViewChange('dashboard')}>
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-xl shadow-lg shadow-indigo-200">
            ♾️
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tighter">AutiCare</span>
        </div>
        
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                currentView === item.id
                  ? 'bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-100 scale-[1.02]'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <p className="text-[10px] text-slate-400 uppercase font-black mb-2 tracking-widest">Patient Actuel</p>
          <div className="flex items-center space-x-3">
            <img src="https://picsum.photos/seed/child/32/32" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="Child" />
            <div>
              <p className="text-sm font-bold text-slate-700">Léo Martin</p>
              <p className="text-[10px] text-slate-500 font-medium">7 ans • TSA Niveau 2</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-2 z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={`flex flex-col items-center p-2 rounded-xl transition-all ${
              currentView === item.id ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-[8px] mt-1 font-black uppercase tracking-tighter">{item.label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>
    </>
  );
};

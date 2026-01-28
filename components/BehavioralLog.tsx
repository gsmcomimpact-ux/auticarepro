
import React, { useState } from 'react';

interface Entry {
  id: string;
  date: string;
  trigger: string;
  behavior: string;
  intensity: string;
  duration: string;
}

export const BehavioralLog: React.FC = () => {
  const [entries, setEntries] = useState<Entry[]>([
    { id: '1', date: '20 Mai 2024 10:30', trigger: 'Bruit de tondeuse', behavior: 'Agitation, cris', intensity: 'Haute', duration: '15 min' },
    { id: '2', date: '19 Mai 2024 14:15', trigger: 'Transition école/maison', behavior: 'Refus d\'avancer', intensity: 'Moyenne', duration: '5 min' },
  ]);

  const [newEntry, setNewEntry] = useState({ trigger: '', behavior: '', intensity: 'Moyenne' });

  const handleAddEntry = () => {
    if (!newEntry.trigger || !newEntry.behavior) return;
    
    const entry: Entry = {
      id: Date.now().toString(),
      date: new Date().toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
      ...newEntry,
      duration: 'À définir'
    };

    setEntries([entry, ...entries]);
    setNewEntry({ trigger: '', behavior: '', intensity: 'Moyenne' });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100">
        <div className="flex items-center space-x-3 mb-8">
            <div className="w-10 h-10 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center text-xl shadow-sm">
                📈
            </div>
            <div>
                <h3 className="text-xl font-black text-slate-800 tracking-tight">Suivi Comportemental (ABC)</h3>
                <p className="text-sm text-slate-400 font-medium">Analysez les antécédents et les conséquences</p>
            </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10 bg-slate-50 p-6 rounded-2xl border border-slate-100">
           <div className="space-y-2">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Antécédent (Trigger)</label>
             <input 
                type="text" 
                value={newEntry.trigger}
                onChange={(e) => setNewEntry({...newEntry, trigger: e.target.value})}
                placeholder="Ex: Changement de routine" 
                className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow" 
             />
           </div>
           <div className="space-y-2">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Comportement</label>
             <input 
                type="text" 
                value={newEntry.behavior}
                onChange={(e) => setNewEntry({...newEntry, behavior: e.target.value})}
                placeholder="Ex: Stimming, cris" 
                className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow" 
             />
           </div>
           <div className="space-y-2">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Intensité</label>
             <select 
                value={newEntry.intensity}
                onChange={(e) => setNewEntry({...newEntry, intensity: e.target.value})}
                className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
             >
                <option>Faible</option>
                <option>Moyenne</option>
                <option>Haute</option>
             </select>
           </div>
           <div className="flex items-end">
             <button 
                onClick={handleAddEntry}
                className="w-full bg-indigo-600 text-white p-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-100 active:scale-95"
             >
                Enregistrer l'entrée
             </button>
           </div>
        </div>

        <div className="space-y-4">
          <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Dernières observations</h4>
          {entries.length === 0 && <p className="text-center py-10 text-slate-400 italic">Aucune donnée pour le moment.</p>}
          {entries.map(entry => (
            <div key={entry.id} className="p-5 bg-white rounded-[1.5rem] border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-indigo-200 hover:shadow-md transition-all group">
              <div className="flex items-start space-x-4">
                <div className={`w-2 h-12 rounded-full shrink-0 ${
                    entry.intensity === 'Haute' ? 'bg-rose-500' : entry.intensity === 'Moyenne' ? 'bg-amber-500' : 'bg-emerald-500'
                }`}></div>
                <div>
                  <p className="text-[10px] font-black text-indigo-500 uppercase mb-1 tracking-tighter">{entry.date}</p>
                  <p className="font-bold text-slate-800 text-lg group-hover:text-indigo-600 transition-colors">Trigger: {entry.trigger}</p>
                  <p className="text-sm text-slate-500 font-medium">Réaction: {entry.behavior}</p>
                </div>
              </div>
              <div className="flex items-center space-x-6 bg-slate-50/50 p-3 rounded-2xl">
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Durée</p>
                  <p className="font-bold text-slate-700">{entry.duration}</p>
                </div>
                <div className="text-center min-w-[80px]">
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Impact</p>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                    entry.intensity === 'Haute' ? 'bg-rose-100 text-rose-700' : 
                    entry.intensity === 'Moyenne' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {entry.intensity}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-xl">💡</div>
              <p className="text-sm text-slate-600 font-medium max-w-lg">
                <span className="font-bold block text-slate-800">Le saviez-vous ?</span>
                L'identification précise des déclencheurs (triggers) permet de réduire de 40% la fréquence des crises par l'anticipation.
              </p>
          </div>
          <button className="text-xs font-black text-indigo-600 uppercase tracking-widest hover:underline">Exporter le PDF</button>
      </div>
    </div>
  );
};

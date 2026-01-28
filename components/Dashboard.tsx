
import React, { useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const COLORS = {
  interaction: "#4433ff",
  sommeil: "#0056b3",
  crises: "#fe6100",
  grid: "#e2e8f0"
};

const chartData = [
  { name: 'Sem 1', interaction: 4, crises: 5, sommeil: 56 },
  { name: 'Sem 2', interaction: 6, crises: 3, sommeil: 60 },
  { name: 'Sem 3', interaction: 5, crises: 4, sommeil: 52 },
  { name: 'Sem 4', interaction: 8, crises: 1, sommeil: 63 },
];

interface Appointment {
  title: string;
  type: string;
  time: string;
}

export const Dashboard: React.FC = () => {
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDate());
  const [showAddForm, setShowAddForm] = useState(false);
  const [newApt, setNewApt] = useState<Appointment>({ title: '', type: 'Soin', time: '09:00' });
  
  // État des rendez-vous
  const [appointments, setAppointments] = useState<Record<number, Appointment[]>>({
    15: [{ title: 'Orthophonie', type: 'Soin', time: '14:00' }],
    18: [{ title: 'Psychomotricité', type: 'Soin', time: '10:30' }],
    20: [{ title: 'Bilan École', type: 'Scolaire', time: '09:00' }, { title: 'ABA Session', type: 'Thérapie', time: '15:00' }],
    22: [{ title: 'Orthophonie', type: 'Soin', time: '14:00' }],
    25: [{ title: 'Sortie Sociale', type: 'Activité', time: '11:00' }],
  });

  const daysInMonth = 31;
  const currentMonth = "Mai 2024";

  const handleAddAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApt.title) return;

    setAppointments(prev => ({
      ...prev,
      [selectedDay]: [...(prev[selectedDay] || []), newApt]
    }));
    
    setNewApt({ title: '', type: 'Soin', time: '09:00' });
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Résumé Mensuel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Séances ce mois" value={Object.values(appointments).flat().length.toString()} delta="+4" color="indigo" />
        <StatCard title="Taux d'assiduité" value="95%" delta="+2%" color="emerald" />
        <StatCard title="Progrès global" value="+18%" delta="Mensuel" color="rose" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Graphique de tendance mensuelle */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
            <span className="w-3 h-3 bg-indigo-600 rounded-full mr-2"></span>
            Évolution des Indicateurs (Mensuel)
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="5 5" vertical={false} stroke={COLORS.grid} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="interaction" stroke={COLORS.interaction} strokeWidth={4} dot={{ r: 4 }} name="Interactions" />
                <Line type="monotone" dataKey="crises" stroke={COLORS.crises} strokeWidth={2} strokeDasharray="5 5" name="Crises" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Détails du jour sélectionné ou Formulaire d'ajout */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col min-h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800">Date : {selectedDay} {currentMonth}</h3>
            {!showAddForm && (
              <button 
                onClick={() => setShowAddForm(true)}
                className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
              >
                +
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto pr-1">
            {showAddForm ? (
              <form onSubmit={handleAddAppointment} className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Libellé du rendez-vous</label>
                  <input 
                    autoFocus
                    type="text" 
                    value={newApt.title}
                    onChange={e => setNewApt({...newApt, title: e.target.value})}
                    placeholder="Ex: Séance de kiné"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Heure</label>
                    <input 
                      type="time" 
                      value={newApt.time}
                      onChange={e => setNewApt({...newApt, time: e.target.value})}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Type</label>
                    <select 
                      value={newApt.type}
                      onChange={e => setNewApt({...newApt, type: e.target.value})}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                    >
                      <option>Soin</option>
                      <option>Thérapie</option>
                      <option>Scolaire</option>
                      <option>Activité</option>
                    </select>
                  </div>
                </div>
                <div className="pt-4 flex space-x-2">
                  <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700">Valider</button>
                  <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold">Annuler</button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                {appointments[selectedDay] && appointments[selectedDay].length > 0 ? (
                  appointments[selectedDay].map((apt, i) => (
                    <div key={i} className="p-4 bg-slate-50 rounded-2xl border-l-4 border-indigo-500 hover:shadow-md transition-shadow group relative">
                      <p className="text-[10px] font-black text-indigo-500 uppercase">{apt.time}</p>
                      <p className="font-bold text-slate-800">{apt.title}</p>
                      <p className="text-xs text-slate-500">{apt.type}</p>
                    </div>
                  ))
                ) : (
                  <div className="h-48 flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <span className="text-3xl mb-2">🗓️</span>
                    <p className="text-sm text-slate-400 font-medium">Aucun rendez-vous pour cette date.</p>
                    <button onClick={() => setShowAddForm(true)} className="mt-3 text-xs font-bold text-indigo-600 underline">Programmer maintenant</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Calendrier Mensuel */}
      <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="text-xl font-black text-slate-800">Calendrier Thérapeutique</h3>
            <p className="text-sm text-slate-400 font-medium">{currentMonth}</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex space-x-2">
              <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">❮</button>
              <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">❯</button>
            </div>
            <button className="hidden md:block px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-black uppercase tracking-widest">Aujourd'hui</button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 md:gap-2">
          {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => (
            <div key={d} className="text-center text-[10px] font-black text-slate-400 uppercase pb-2">{d}</div>
          ))}
          
          {[...Array(daysInMonth)].map((_, i) => {
            const day = i + 1;
            const dayApts = appointments[day] || [];
            const isToday = day === new Date().getDate();
            const isSelected = day === selectedDay;

            return (
              <button
                key={day}
                onClick={() => {
                  setSelectedDay(day);
                  setShowAddForm(false);
                }}
                className={`h-16 md:h-28 rounded-2xl border transition-all flex flex-col p-2 relative group overflow-hidden ${
                  isSelected ? 'border-indigo-600 bg-indigo-50/20 ring-2 ring-indigo-500/20' : 
                  isToday ? 'border-indigo-200 bg-slate-50' : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
                }`}
              >
                <span className={`text-xs font-black ${isSelected ? 'text-indigo-600' : isToday ? 'text-indigo-500' : 'text-slate-400'}`}>{day}</span>
                
                {dayApts.length > 0 && (
                  <div className="mt-auto w-full">
                    <div className="flex flex-wrap gap-1 mb-1">
                      {dayApts.map((_, idx) => (
                        <div key={idx} className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                      ))}
                    </div>
                    <div className="hidden md:block">
                      {dayApts.slice(0, 2).map((apt, idx) => (
                        <div key={idx} className="text-[8px] leading-tight text-slate-600 font-bold truncate bg-white/60 mb-0.5 px-1 rounded">
                          • {apt.title}
                        </div>
                      ))}
                      {dayApts.length > 2 && <div className="text-[7px] text-indigo-400 font-black">+{dayApts.length - 2} AUTRES</div>}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-slate-50 pt-6">
          <LegendItem color="bg-indigo-500" label="Soin / Séance" />
          <LegendItem color="bg-amber-500" label="École / Scolaire" />
          <LegendItem color="bg-emerald-500" label="Activité sociale" />
          <LegendItem color="bg-rose-500" label="Évaluation" />
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, delta, color }: any) => {
  const colorMap: any = {
    emerald: "text-emerald-600 bg-emerald-50",
    rose: "text-rose-600 bg-rose-50",
    indigo: "text-indigo-600 bg-indigo-50"
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
      <div className="flex items-end justify-between mt-2">
        <h4 className="text-3xl font-black text-slate-800">{value}</h4>
        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${colorMap[color]}`}>
          {delta}
        </span>
      </div>
    </div>
  );
};

const LegendItem = ({ color, label }: { color: string, label: string }) => (
  <div className="flex items-center space-x-2">
    <div className={`w-2 h-2 rounded-full ${color}`}></div>
    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
  </div>
);

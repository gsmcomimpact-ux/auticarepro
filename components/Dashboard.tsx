
import React, { useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';

const COLORS = {
  interaction: "#4f46e5",
  crises: "#f43f5e",
  sommeil: "#0ea5e9",
  grid: "#f1f5f9"
};

const chartData = [
  { name: 'Lun', interaction: 4, crises: 2, sommeil: 8 },
  { name: 'Mar', interaction: 6, crises: 1, sommeil: 7.5 },
  { name: 'Mer', interaction: 3, crises: 4, sommeil: 6 },
  { name: 'Jeu', interaction: 8, crises: 0, sommeil: 9 },
  { name: 'Ven', interaction: 5, crises: 2, sommeil: 7 },
  { name: 'Sam', interaction: 9, crises: 1, sommeil: 8.5 },
  { name: 'Dim', interaction: 7, crises: 1, sommeil: 8 },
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
  
  const [appointments, setAppointments] = useState<Record<number, Appointment[]>>({
    [new Date().getDate()]: [{ title: 'ABA Therapy', type: 'Thérapie', time: '14:00' }],
    [new Date().getDate() + 1]: [{ title: 'Orthophonie', type: 'Soin', time: '10:30' }],
  });

  const handleAddAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApt.title) return;
    setAppointments(prev => ({ ...prev, [selectedDay]: [...(prev[selectedDay] || []), newApt] }));
    setNewApt({ title: '', type: 'Soin', time: '09:00' });
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Top Professional Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Score Social" value="78/100" delta="+12%" color="indigo" icon="🤝" />
        <StatCard title="Stabilité Émotive" value="Bien" delta="Stable" color="emerald" icon="🧘" />
        <StatCard title="Nuit Moyenne" value="8.2h" delta="-0.5h" color="sky" icon="🌙" />
        <StatCard title="Total Séances" value="24" delta="Ce mois" color="rose" icon="📅" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Analytics Card */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 transition-all hover:shadow-2xl">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-xl font-black text-slate-800 flex items-center">
                <span className="w-2 h-6 bg-indigo-600 rounded-full mr-3"></span>
                Analyse de Performance Hebdomadaire
              </h3>
              <p className="text-sm text-slate-400 font-medium">Données synchronisées avec les séances ABA</p>
            </div>
            <div className="flex bg-slate-50 p-1 rounded-xl">
               <button className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest bg-white shadow-sm rounded-lg text-indigo-600">Interactions</button>
               <button className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">Crises</button>
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorInter" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.interaction} stopOpacity={0.1}/>
                    <stop offset="95%" stopColor={COLORS.interaction} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: '700' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: '700' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', padding: '15px' }} 
                  itemStyle={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase' }}
                />
                <Area type="monotone" dataKey="interaction" stroke={COLORS.interaction} strokeWidth={4} fillOpacity={1} fill="url(#colorInter)" name="Interactions" />
                <Line type="monotone" dataKey="crises" stroke={COLORS.crises} strokeWidth={2} strokeDasharray="4 4" name="Alertes" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Agenda Card */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-800">Prochaines Séances</h3>
              <button 
                onClick={() => setShowAddForm(true)}
                className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all transform active:scale-90"
              >
                <span className="text-xl font-bold">+</span>
              </button>
           </div>
           
           <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {Object.values(appointments).flat().map((apt, i) => (
                <div key={i} className="group relative p-5 bg-slate-50 rounded-3xl border border-transparent hover:border-indigo-100 hover:bg-white transition-all cursor-default shadow-sm hover:shadow-md">
                   <div className="flex items-center justify-between mb-2">
                     <span className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md uppercase">{apt.time}</span>
                     <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                   </div>
                   <p className="font-black text-slate-800 text-lg group-hover:text-indigo-600 transition-colors">{apt.title}</p>
                   <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{apt.type}</p>
                </div>
              ))}
              {Object.values(appointments).flat().length === 0 && (
                <div className="text-center py-12 text-slate-300 italic">Aucune séance prévue</div>
              )}
           </div>
        </div>
      </div>

      {/* Summary / Reports Panel */}
      <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
         <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-indigo-500/20 transition-all"></div>
         <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-xl">
               <h3 className="text-3xl font-black mb-4 leading-tight">Générer le rapport clinique mensuel</h3>
               <p className="text-indigo-100/70 font-medium leading-relaxed">
                 Notre IA compile automatiquement les notes, les courbes de comportement et les progrès sociaux de Léo pour créer un PDF prêt pour votre prochain RDV médical.
               </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
               <button className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl shadow-xl transition-all hover:-translate-y-1">
                 Télécharger le Rapport PDF
               </button>
               <button className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-black rounded-2xl backdrop-blur-md border border-white/10 transition-all">
                 Partager avec l'AVS
               </button>
            </div>
         </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, delta, color, icon }: any) => {
  const themes: any = {
    indigo: "from-indigo-600 to-indigo-700 shadow-indigo-200 text-white",
    emerald: "bg-white text-slate-800 shadow-slate-100",
    sky: "bg-white text-slate-800 shadow-slate-100",
    rose: "bg-white text-slate-800 shadow-slate-100"
  };

  return (
    <div className={`p-6 rounded-[2rem] border border-slate-100 shadow-xl transition-all hover:-translate-y-1 group ${themes[color] || 'bg-white'}`}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-2xl group-hover:scale-110 transition-transform">{icon}</span>
        <span className={`text-[10px] font-black uppercase tracking-[0.15em] px-2 py-1 rounded-lg ${color === 'indigo' ? 'bg-white/20' : 'bg-slate-50 text-slate-400'}`}>
          {delta}
        </span>
      </div>
      <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${color === 'indigo' ? 'text-indigo-200' : 'text-slate-400'}`}>{title}</p>
      <h4 className="text-3xl font-black tracking-tighter">{value}</h4>
    </div>
  );
};

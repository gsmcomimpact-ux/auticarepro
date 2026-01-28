
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";

interface Note {
  date: string;
  type: string;
  summary: string;
  therapist: string;
  audioUrl?: string;
  isProcessing?: boolean;
}

export const ClinicalNotes: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([
    { date: '15 Mai 2024', type: 'Orthophonie', summary: 'Amélioration de la prononciation des phonèmes /f/ et /v/. Utilisation de supports visuels efficace.', therapist: 'Dr. Valérie G.' },
    { date: '10 Mai 2024', type: 'Psychologie', summary: 'Bilan de mi-parcours : Léo montre une meilleure gestion des frustrations lors des transitions.', therapist: 'Dr. Marc L.' },
    { date: '02 Mai 2024', type: 'École', summary: 'Observation en classe : Interaction positive avec un pair lors de l\'atelier peinture.', therapist: 'Mme Durand (AVS)' },
  ]);

  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const generateAISummary = async (audioBlob: Blob): Promise<string> => {
    try {
      const base64Audio = await blobToBase64(audioBlob);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          {
            parts: [
              { inlineData: { mimeType: audioBlob.type, data: base64Audio } },
              { text: "Transcription et résumé court : Analyse cet audio clinique et fournis un résumé professionnel de maximum 20 mots en français." }
            ]
          }
        ]
      });

      return response.text || "Résumé indisponible après analyse.";
    } catch (error) {
      console.error("Erreur d'analyse IA:", error);
      return "Note vocale enregistrée. (Analyse automatique échouée)";
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        const tempId = Date.now().toString();
        const newNote: Note = {
          date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
          type: 'Note Vocale',
          summary: 'Analyse du contenu par l\'IA en cours...',
          therapist: 'Praticien (Moi)',
          audioUrl: audioUrl,
          isProcessing: true
        };

        setNotes(prev => [newNote, ...prev]);

        // Générer le résumé via Gemini
        const aiSummary = await generateAISummary(audioBlob);
        
        setNotes(prev => prev.map(n => 
          (n.audioUrl === audioUrl) 
            ? { ...n, summary: aiSummary, isProcessing: false } 
            : n
        ));
        
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Erreur d'accès au micro:", err);
      alert("Impossible d'accéder au microphone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="space-y-6">
       <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Notes de Séance et Comptes-rendus</h3>
              <p className="text-sm text-slate-500">Historique avec transcription intelligente</p>
            </div>
            
            <div className="flex items-center space-x-2">
              {!isRecording ? (
                <button 
                  onClick={startRecording}
                  className="flex items-center space-x-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl font-bold hover:bg-indigo-100 transition border border-indigo-100 shadow-sm"
                >
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
                  <span>Nouvelle note vocale</span>
                </button>
              ) : (
                <button 
                  onClick={stopRecording}
                  className="flex items-center space-x-2 bg-rose-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-rose-700 transition shadow-lg animate-pulse"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <rect x="5" y="5" width="10" height="10" />
                  </svg>
                  <span>Arrêter l'enregistrement</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4">
             {notes.map((note, idx) => (
               <div key={idx} className={`p-5 border rounded-2xl transition group bg-white shadow-sm ${note.isProcessing ? 'border-indigo-200 bg-indigo-50/20' : 'border-slate-100'}`}>
                 <div className="flex justify-between items-start mb-3">
                   <div>
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{note.date}</span>
                     <div className="flex items-center space-x-2 mt-1">
                        <h4 className="font-bold text-slate-900">{note.type}</h4>
                        {note.audioUrl && <span className="inline-flex items-center justify-center bg-indigo-100 text-indigo-600 w-5 h-5 rounded-full text-[10px]">AI</span>}
                     </div>
                   </div>
                   <span className="bg-slate-100 text-slate-600 text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider">{note.therapist}</span>
                 </div>
                 
                 <div className="relative">
                    {note.isProcessing && (
                      <div className="absolute inset-0 bg-white/60 flex items-center space-x-2 z-10">
                        <div className="flex space-x-1">
                          <div className="w-1 h-1 bg-indigo-600 rounded-full animate-bounce"></div>
                          <div className="w-1 h-1 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                          <div className="w-1 h-1 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                        </div>
                        <span className="text-[10px] font-bold text-indigo-600 uppercase">Analyse IA...</span>
                      </div>
                    )}
                    <p className={`text-sm leading-relaxed ${note.isProcessing ? 'text-slate-300' : 'text-slate-600'}`}>
                      {note.summary}
                    </p>
                 </div>
                 
                 {note.audioUrl && (
                   <div className="mt-4 flex items-center space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white shrink-0 shadow-sm">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </div>
                      <audio src={note.audioUrl} controls className="flex-1 h-8 custom-audio-player" />
                   </div>
                 )}

                 <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
                    <div className="flex -space-x-2">
                       <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-200"></div>
                       <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-300"></div>
                    </div>
                    <button className="text-[10px] font-black text-indigo-500 uppercase tracking-tighter hover:text-indigo-700 transition">Voir le rapport complet</button>
                 </div>
               </div>
             ))}
          </div>
       </div>

       <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 rounded-3xl text-white flex flex-col md:flex-row items-center justify-between shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
          <div className="relative z-10 mb-4 md:mb-0">
             <h3 className="text-xl font-bold mb-2">Centralisation Thérapeutique</h3>
             <p className="text-indigo-100 text-sm max-w-md">L'IA analyse vos notes vocales pour extraire automatiquement les points clés et les intégrer au suivi de Léo.</p>
          </div>
          <button className="relative z-10 bg-white text-indigo-600 px-6 py-3 rounded-2xl font-black text-xs uppercase shadow-2xl hover:bg-indigo-50 transition whitespace-nowrap tracking-widest">
            Partager avec l'équipe
          </button>
       </div>
    </div>
  );
};

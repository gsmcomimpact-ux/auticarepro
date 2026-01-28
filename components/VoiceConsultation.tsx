
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from "@google/genai";

const LANGUAGES = [
  { id: 'fr-FR', label: 'Français', code: 'FR', icon: '🇫🇷', welcome: 'Bonjour, comment puis-je vous aider ?' },
  { id: 'en-US', label: 'English', code: 'EN', icon: '🇺🇸', welcome: 'Hello, how can I assist you today?' },
  { id: 'ha-NE', label: 'Haoussa', code: 'HA', icon: '🇳🇪', welcome: 'Sannu, yaya zan iya taimaka muku?' },
  { id: 'dyo-SN', label: 'Dioula', code: 'DY', icon: '🇧🇫', welcome: 'I ni ce, n bɛ se ka i dɛmɛ cogo di?' },
  { id: 'dje-NE', label: 'Zerma', code: 'ZE', icon: '🇳🇪', welcome: 'Fofo, mate no ay ga ba ka ni gaba?' },
];

const getSystemInstruction = (lang: typeof LANGUAGES[0]) => `
Tu es l'Expert Senior AutiCare Pro.
TON OBJECTIF : Détecter la langue de l'utilisateur et répondre avec expertise clinique sur l'autisme.

RÈGLES CRITIQUES :
1. DÉTECTION : Analyse la langue parlée par l'utilisateur. 
2. VALIDATION : Les langues supportées sont : Français, Anglais, Haoussa, Dioula, Zerma.
3. HORS-CIBLE : Si l'utilisateur parle une langue NON supportée (ex: Espagnol, Chinois, Wolof), réponds poliment : "Désolé, je ne supporte que le Français, l'Anglais, le Haoussa, le Dioula et le Zerma. Veuillez choisir l'une de ces langues."
4. RÉPONSE : Si la langue est supportée, réponds exclusivement dans cette langue.
5. TONALITÉ : Professionnelle, empathique et structurée.
`;

type SessionStatus = 'selecting' | 'connecting' | 'active' | 'error' | 'lang-mismatch' | 'mic-denied' | 'network-error';

export const VoiceConsultation: React.FC = () => {
  const [status, setStatus] = useState<SessionStatus>('selecting');
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const [transcript, setTranscript] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const createBlob = (data: Float32Array, sampleRate: number): Blob => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) int16[i] = data[i] * 32768;
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: `audio/pcm;rate=${sampleRate}`,
    };
  };

  const startConsultation = async () => {
    setStatus('connecting');
    setErrorMessage('');
    
    try {
      // 1. Microphone access
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (micErr: any) {
        if (micErr.name === 'NotAllowedError' || micErr.name === 'PermissionDeniedError') {
          setStatus('mic-denied');
          setErrorMessage("Accès au microphone refusé. Veuillez autoriser l'accès dans les paramètres de votre navigateur.");
        } else {
          setStatus('error');
          setErrorMessage("Impossible d'accéder au microphone. Vérifiez s'il est utilisé par une autre application.");
        }
        return;
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const currentSampleRate = inputAudioContextRef.current.sampleRate;
      
      audioContextRef.current = new AudioContext({ sampleRate: 24000 });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setStatus('active');
            const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const sum = inputData.reduce((a, b) => a + Math.abs(b), 0);
              setAudioLevel(sum / inputData.length);
              
              const pcmBlob = createBlob(inputData, currentSampleRate);
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              setTranscript(text);
              
              const lowerText = text.toLowerCase();
              if (lowerText.includes("langue non supportée") || lowerText.includes("not supported language") || lowerText.includes("désolé, je ne supporte que")) {
                setStatus('lang-mismatch');
              }
            }
            
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && audioContextRef.current) {
              const ctx = audioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => { try { s.stop(); } catch(e) {} });
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onclose: () => {
            if (status === 'active') setStatus('selecting');
          },
          onerror: (e) => {
            console.error("Erreur Live:", e);
            setStatus('network-error');
            setErrorMessage("Erreur de connexion avec le serveur IA. Veuillez vérifier votre connexion internet.");
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          systemInstruction: getSystemInstruction(selectedLang),
          inputAudioTranscription: {},
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMessage("Une erreur inattendue est survenue lors de l'initialisation de la session.");
    }
  };

  const stopConsultation = () => {
    sessionRef.current?.close();
    inputAudioContextRef.current?.close();
    audioContextRef.current?.close();
    setStatus('selecting');
    setAudioLevel(0);
    setTranscript('');
    setErrorMessage('');
  };

  const renderErrorState = (title: string, message: string, icon: string) => (
    <div className="animate-in fade-in zoom-in-95 duration-500 text-center">
      <div className="mb-6 flex justify-center">
        <div className="w-20 h-20 bg-rose-100 text-rose-600 rounded-3xl flex items-center justify-center text-4xl shadow-lg ring-8 ring-rose-50">
          {icon}
        </div>
      </div>
      <h2 className="text-3xl font-black text-rose-600 mb-4 tracking-tight">{title}</h2>
      <p className="text-slate-500 font-medium max-w-sm mx-auto mb-10 leading-relaxed italic">
        {message}
      </p>
      <div className="flex flex-col space-y-3 items-center">
        <button
          onClick={startConsultation}
          className="px-10 py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-700 transition-all hover:-translate-y-1"
        >
          Réessayer
        </button>
        <button
          onClick={() => setStatus('selecting')}
          className="text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-slate-600 transition"
        >
          Retour à la sélection
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-[3.5rem] p-10 shadow-2xl border border-slate-100 relative overflow-hidden min-h-[550px] flex flex-col justify-center">
        {/* Animated Background Pulse */}
        <div 
          className="absolute inset-0 opacity-15 pointer-events-none transition-all duration-700"
          style={{ 
            background: `radial-gradient(circle at center, ${status === 'active' ? '#4f46e5' : status.includes('error') || status.includes('denied') || status === 'lang-mismatch' ? '#f43f5e' : '#f1f5f9'} 0%, transparent ${Math.min(20 + audioLevel * 1500, 100)}%)` 
          }}
        />

        <div className="relative z-10 text-center">
          {status === 'selecting' && (
            <div className="animate-in fade-in zoom-in-95 duration-700">
              <div className="mb-6 flex justify-center">
                <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center text-white text-3xl shadow-xl">
                  🎙️
                </div>
              </div>
              <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tighter">Consultation Live Expert</h2>
              <p className="text-slate-500 mb-12 font-medium max-w-md mx-auto italic">Parlez directement à notre IA spécialisée en autisme. La détection est automatique.</p>
              
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-12">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => setSelectedLang(lang)}
                    className={`p-4 rounded-[2rem] border-2 transition-all group flex flex-col items-center space-y-2 transform active:scale-90 ${
                      selectedLang.id === lang.id 
                      ? 'border-indigo-600 bg-white shadow-xl shadow-indigo-100 ring-4 ring-indigo-50' 
                      : 'border-slate-50 hover:border-indigo-200 bg-slate-50/50'
                    }`}
                  >
                    <span className="text-4xl group-hover:scale-110 transition-transform mb-1">{lang.icon}</span>
                    <span className={`font-black uppercase tracking-widest text-[9px] ${selectedLang.id === lang.id ? 'text-indigo-600' : 'text-slate-400'}`}>
                      {lang.label}
                    </span>
                  </button>
                ))}
              </div>

              <button
                onClick={startConsultation}
                className="group relative inline-flex items-center justify-center px-12 py-5 font-black text-white bg-indigo-600 rounded-[2rem] shadow-2xl shadow-indigo-200 hover:bg-indigo-700 transition-all hover:-translate-y-1"
              >
                <span className="mr-3 text-lg">Lancer la session</span>
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center group-hover:rotate-12 transition-transform">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                   </svg>
                </div>
              </button>
            </div>
          )}

          {status === 'lang-mismatch' && renderErrorState("Langue non reconnue", "Nous supportons uniquement ces 5 langues pour garantir une expertise clinique précise.", "⚠️")}
          {status === 'mic-denied' && renderErrorState("Microphone Bloqué", errorMessage, "🚫")}
          {status === 'network-error' && renderErrorState("Problème de Réseau", errorMessage, "🌐")}
          {status === 'error' && renderErrorState("Erreur Technique", errorMessage, "⚙️")}

          {(status === 'active' || status === 'connecting') && (
            <>
              <div className="flex justify-center mb-10">
                <div className={`p-4 rounded-full border-2 transition-all duration-500 ${status === 'active' ? 'border-indigo-100 scale-105' : 'border-slate-50'}`}>
                  <button
                    onClick={status === 'active' ? stopConsultation : undefined}
                    disabled={status === 'connecting'}
                    className={`w-40 h-40 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl relative ${
                      status === 'active' ? 'bg-rose-500 hover:bg-rose-600' : 
                      status === 'connecting' ? 'bg-slate-100' : 'bg-indigo-600'
                    }`}
                  >
                    {status === 'active' ? (
                      <div className="flex items-center space-x-1.5 h-16">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                          <div 
                            key={i} 
                            className="w-2.5 bg-white rounded-full transition-all duration-100" 
                            style={{ 
                              height: `${20 + (audioLevel * (400 + Math.random() * 200))}%`,
                              opacity: 0.6 + (Math.random() * 0.4)
                            }}
                          ></div>
                        ))}
                      </div>
                    ) : status === 'connecting' ? (
                      <div className="w-12 h-12 border-4 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin"></div>
                    ) : (
                      <span className="text-5xl">📡</span>
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                  {status === 'active' ? "Consultation en cours" : 
                   status === 'connecting' ? "Calibrage Audio..." : "Prêt"}
                </h2>
                
                <div className="flex justify-center space-x-2">
                   <span className="inline-flex items-center px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-black uppercase tracking-widest border border-indigo-100">
                    <span className="mr-2">{selectedLang.icon}</span> Mode Intelligent
                  </span>
                  <span className="inline-flex items-center px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100 animate-pulse">
                    En Direct
                  </span>
                </div>
              </div>

              <div className="max-w-2xl mx-auto mt-12 min-h-[160px] bg-slate-50/50 backdrop-blur-xl rounded-[2.5rem] border border-slate-100 p-8 flex flex-col items-center justify-center text-center shadow-inner relative group">
                 {status === 'active' ? (
                    <div className="space-y-4 w-full">
                       <p className="text-slate-800 font-bold text-xl leading-relaxed italic">
                         "{transcript || `Je vous écoute en n'importe quelle langue supportée...`}"
                       </p>
                       <div className="flex justify-center space-x-2">
                          {[1,2,3,4].map(i => <div key={i} className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: `${i*0.15}s`}}></div>)}
                       </div>
                    </div>
                 ) : (
                    <div className="space-y-2">
                      <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto mb-4"></div>
                      <p className="text-slate-400 text-sm font-semibold uppercase tracking-widest">
                        Synchronisation du flux vocal...
                      </p>
                    </div>
                 )}
              </div>

              {status === 'active' && (
                <button 
                  onClick={stopConsultation} 
                  className="mt-10 px-8 py-3 bg-slate-100 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-rose-50 hover:text-rose-600 transition-all active:scale-95"
                >
                  Terminer la session
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white shadow-xl flex items-center space-x-6">
          <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center text-2xl shrink-0">🤖</div>
          <div>
            <h4 className="font-black uppercase text-xs tracking-widest text-indigo-200 mb-1">Détection Auto</h4>
            <p className="text-sm font-medium leading-snug">L'IA identifie votre langue dynamiquement pour un confort maximal.</p>
          </div>
        </div>
        <div className="bg-white rounded-[2.5rem] p-8 text-slate-800 shadow-xl border border-slate-100 flex items-center space-x-6">
          <div className="w-16 h-16 bg-slate-50 rounded-3xl flex items-center justify-center text-2xl shrink-0">🔇</div>
          <div>
            <h4 className="font-black uppercase text-xs tracking-widest text-slate-400 mb-1">Protection</h4>
            <p className="text-sm font-medium leading-snug">Traitement vocal localisé et sécurisé. Aucune donnée n'est stockée inutilement.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

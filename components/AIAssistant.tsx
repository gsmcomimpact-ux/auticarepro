
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";

const SYSTEM_PROMPT = `Tu es l'Assistant Expert Clinique d'AutiCare Pro, spécialisé dans les Troubles du Spectre de l'Autisme (TSA).
Ton rôle est de fournir un soutien de niveau professionnel international.

DIRECTIVES DE COMMUNICATION :
1. LANGUE : Identifie la langue de l'utilisateur (Français, English, Haoussa, Dioula, Zerma) et réponds avec une fluidité parfaite.
2. POSTURE CLINIQUE : 
   - En Français/Anglais : Utilise une terminologie académique rigoureuse (DSM-5, ICD-11).
   - En langues locales : Privilégie une approche par l'analogie et le conseil pratique immédiat.
3. STRUCTURE DES RÉPONSES :
   - Salutation respectueuse.
   - Validation empathique du défi rencontré.
   - Recommandation basée sur l'ABA, le TEACCH ou le PECS.
   - 2 actions concrètes (par ex. : gestion sensorielle, aide visuelle).
4. LIMITES : Précise que tu es un support décisionnel et non un diagnostic final.
5. CONCISION : Les réponses doivent être structurées en points pour une lecture et une écoute facile.`;

export const AIAssistant: React.FC = () => {
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([
    { role: 'ai', text: 'Welcome to AutiCare Expert Space. Bienvenue dans votre espace expert. I can assist you in English, French, Haoussa, Dioula, or Zerma. How can I help with your child today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'fr-FR';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        handleSend(transcript);
      };

      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);
      recognitionRef.current = recognition;
    }
  }, []);

  const decodeBase64 = (base64: string) => {
    const binaryString = window.atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, sampleRate);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;
    return buffer;
  };

  const playTTS = async (text: string) => {
    try {
      setIsPlaying(true);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        if (!audioContextRef.current) audioContextRef.current = new AudioContext({ sampleRate: 24000 });
        const ctx = audioContextRef.current;
        const audioBuffer = await decodeAudioData(decodeBase64(base64Audio), ctx, 24000);
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.onended = () => setIsPlaying(false);
        source.start();
      } else {
        setIsPlaying(false);
      }
    } catch (error) {
      console.error(error);
      setIsPlaying(false);
    }
  };

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || loading) return;

    setInput('');
    const newMessages = [...messages, { role: 'user', text: textToSend }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: newMessages.map(m => ({
          role: m.role === 'ai' ? 'model' : 'user',
          parts: [{ text: m.text }]
        })),
        config: {
          systemInstruction: SYSTEM_PROMPT,
          temperature: 0.6,
          topP: 0.9,
        },
      });

      const aiResponse = response.text || "Processing your request...";
      setMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
      await playTTS(aiResponse);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'ai', text: "Service temporary unavailable. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  return (
    <div className="bg-white rounded-[2rem] shadow-2xl border border-slate-200 flex flex-col h-[75vh] overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-xl shadow-lg">✨</div>
            <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${loading || isPlaying ? 'bg-indigo-400 animate-pulse' : 'bg-emerald-400'}`}></div>
          </div>
          <div>
            <h3 className="font-black text-sm uppercase tracking-wider">Clinical AI Supervisor</h3>
            <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest">Global Multilingual Support</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
           <span className="text-[10px] bg-white/10 px-3 py-1 rounded-full font-black tracking-widest">MULTI-LANG</span>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div className={`relative max-w-[85%] p-5 rounded-3xl shadow-sm ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-white text-slate-800 rounded-tl-none border border-slate-200'
            }`}>
              <p className="text-sm leading-relaxed font-medium whitespace-pre-wrap">{m.text}</p>
              {m.role === 'ai' && (
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <button 
                    onClick={() => playTTS(m.text)}
                    className="text-indigo-600 hover:text-indigo-800 transition flex items-center space-x-2"
                    disabled={isPlaying}
                  >
                    <div className="w-6 h-6 bg-indigo-50 rounded-full flex items-center justify-center">
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M11 5a1 1 0 011 1v8a1 1 0 01-1 1l-3-3H5a1 1 0 01-1-1V8a1 1 0 011-1h2l3-3z" />
                      </svg>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest">Voice</span>
                  </button>
                  <span className="text-[9px] text-slate-400 font-bold tracking-widest">AutiCare Clinical Engine</span>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 p-5 rounded-3xl flex items-center space-x-3 shadow-sm">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              </div>
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Analyzing...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 border-t border-slate-200 bg-white">
        <div className="flex items-center space-x-4">
          <button
            onClick={toggleListening}
            className={`w-14 h-14 rounded-2xl transition-all shadow-xl flex items-center justify-center shrink-0 ${
              isListening 
                ? 'bg-rose-500 text-white animate-pulse' 
                : 'bg-slate-100 text-slate-600 hover:bg-indigo-600 hover:text-white'
            }`}
          >
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </button>
          
          <div className="flex-1 relative group">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder={isListening ? "Listening..." : "Type in any supported language..."}
              className="w-full pl-6 pr-14 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-500 focus:bg-white transition-all outline-none text-sm font-medium"
            />
            <button 
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg hover:bg-indigo-700 transition disabled:opacity-30 disabled:shadow-none"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
        <div className="mt-4 flex justify-between items-center text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
          <span>Press Enter to consult</span>
          <div className="flex space-x-3 text-indigo-500">
            <span>EN</span><span>•</span><span>FR</span><span>•</span><span>HA</span><span>•</span><span>DY</span><span>•</span><span>ZE</span>
          </div>
        </div>
      </div>
    </div>
  );
};

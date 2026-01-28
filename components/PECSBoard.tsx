
import React, { useState, useRef } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";

const CATEGORIES = ['Besoins', 'Aliments', 'Actions', 'Émotions'];

const CARDS = [
  { id: 1, text: 'J\'ai soif', icon: '🥤', category: 'Besoins' },
  { id: 2, text: 'J\'ai faim', icon: '🍎', category: 'Besoins' },
  { id: 3, text: 'Toilettes', icon: '🚽', category: 'Besoins' },
  { id: 4, text: 'Calin', icon: '🫂', category: 'Émotions' },
  { id: 5, text: 'Jouer', icon: '⚽', category: 'Actions' },
  { id: 6, text: 'Dormir', icon: '😴', category: 'Actions' },
  { id: 7, text: 'En colère', icon: '😠', category: 'Émotions' },
  { id: 8, text: 'Content', icon: '😊', category: 'Émotions' },
];

export const PECSBoard: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('Besoins');
  const [sentence, setSentence] = useState<any[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);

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

  const speakCard = async (text: string) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } },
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
        source.start();
      }
    } catch (e) { console.error(e); }
  };

  const addToSentence = (card: any) => {
    if (sentence.length < 5) {
      setSentence([...sentence, card]);
      speakCard(card.text);
    }
  };

  const playFullSentence = () => {
    const fullText = sentence.map(c => c.text).join(' ');
    speakCard(fullText);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-slate-800">Ma Phrase</h3>
          {sentence.length > 0 && (
            <button 
              onClick={playFullSentence}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-2"
            >
              <span>🔊 Lire tout</span>
            </button>
          )}
        </div>
        <div className="min-h-32 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex items-center p-4 gap-4 overflow-x-auto">
          {sentence.length === 0 && <p className="text-slate-400 mx-auto italic">Construisez votre message...</p>}
          {sentence.map((card, idx) => (
            <div key={idx} className="bg-white p-3 rounded-xl shadow-sm border border-slate-200 flex flex-col items-center shrink-0">
              <span className="text-3xl mb-1">{card.icon}</span>
              <span className="text-[10px] font-bold uppercase">{card.text}</span>
            </div>
          ))}
          {sentence.length > 0 && (
            <button 
              onClick={() => setSentence([])}
              className="ml-auto shrink-0 w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-6 py-2 rounded-full font-bold whitespace-nowrap transition ${
              selectedCategory === cat ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-500'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {CARDS.filter(c => c.category === selectedCategory).map(card => (
          <button
            key={card.id}
            onClick={() => addToSentence(card)}
            className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:scale-105 transition-all flex flex-col items-center group"
          >
            <span className="text-5xl mb-4">{card.icon}</span>
            <span className="text-sm font-bold text-slate-700 uppercase">{card.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

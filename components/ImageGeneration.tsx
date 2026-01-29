
import React, { useState } from 'react';
import { ImageIcon } from './Icons';
import { generateImage } from '../services/gemini';

const ImageGeneration: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [ratio, setRatio] = useState<"1:1" | "16:9" | "9:16" | "4:3" | "3:4">("1:1");
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);

  const ratios = ["1:1", "16:9", "9:16", "4:3", "3:4"] as const;

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    
    setIsGenerating(true);
    try {
      const imageUrl = await generateImage(prompt, ratio);
      setResultImage(imageUrl);
    } catch (error) {
      alert("Rasm yaratishda xatolik yuz berdi.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-full animate-fade-in overflow-hidden">
      {/* Left Sidebar: Settings */}
      <div className="w-full md:w-80 p-6 space-y-8 border-r border-white/5 flex flex-col bg-[#050505]">
        <div className="space-y-3">
          <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Ijodiy Prompt</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Kibernetik o'rmon, neon qo'ziqorinlar, raqamli san'at uslubida..."
            className="w-full h-40 bg-[#111] border border-white/5 rounded-2xl p-4 text-sm text-gray-200 focus:outline-none focus:border-indigo-500/50 resize-none placeholder:text-gray-600 transition-all"
          />
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Nisbat (Ratio)</label>
          <div className="grid grid-cols-3 gap-2">
            {ratios.map((r) => (
              <button
                key={r}
                onClick={() => setRatio(r)}
                className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                  ratio === r 
                    ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400' 
                    : 'bg-[#111] border-white/5 text-gray-500 hover:text-gray-300 hover:bg-[#181818]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={!prompt.trim() || isGenerating}
          className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transition-all active:scale-95 ${
            prompt.trim() && !isGenerating
              ? 'studio-gradient text-white'
              : 'bg-[#111] border border-white/5 text-gray-600'
          }`}
        >
          {isGenerating ? 'Yaratilmoqda...' : 'Rasm Yaratish'}
        </button>
      </div>

      {/* Main Area: Canvas */}
      <div className="flex-1 bg-[#050505] flex items-center justify-center p-8 overflow-hidden">
        <div className={`relative w-full h-full rounded-[32px] border border-white/5 bg-[#0a0a0a] flex items-center justify-center overflow-hidden transition-all duration-500 ${isGenerating ? 'opacity-50 blur-sm' : ''}`}>
          {resultImage ? (
            <img 
              src={resultImage} 
              alt="Generated" 
              className="max-w-full max-h-full object-contain animate-fade-in shadow-2xl"
            />
          ) : (
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#111] flex items-center justify-center border border-white/5">
                <ImageIcon className="w-8 h-8 text-gray-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-extrabold text-white tracking-tight uppercase italic">Tuval bo'sh</h3>
                <p className="text-sm text-gray-500 font-medium">Hayotingizga kirib kelishi uchun tasvirlang</p>
              </div>
            </div>
          )}
          
          {isGenerating && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageGeneration;

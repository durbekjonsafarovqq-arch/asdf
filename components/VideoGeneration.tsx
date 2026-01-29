
import React, { useState, useEffect } from 'react';
import { VideoIcon, SparklesIcon } from './Icons';
import { GoogleGenAI } from "@google/genai";

const VideoGeneration: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [resolution, setResolution] = useState('720p');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  const statusMessages = [
    "Prompt tahlil qilinmoqda...",
    "AI kadrlar yaratmoqda...",
    "Render jarayoni davom etmoqda...",
    "Video piksellari boyitilmoqda...",
    "Yakuniy ishlov berish..."
  ];

  useEffect(() => {
    let interval: any;
    if (isGenerating) {
      let i = 0;
      setStatus(statusMessages[0]);
      interval = setInterval(() => {
        i = (i + 1) % statusMessages.length;
        setStatus(statusMessages[i]);
      }, 8000);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setVideoUrl(null);
    setStatus("Tayyorlanmoqda...");

    try {
      // Create fresh instance right before call as per guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Using Veo 3.1 Fast model for better performance
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: resolution as '720p' | '1080p', 
          aspectRatio: '16:9'
        }
      });

      // Polling for completion
      while (!operation.done) {
        // Wait 10 seconds between checks
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        // Fetch the video bytes with the API key
        const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        if (!response.ok) throw new Error("Video faylni yuklab olishda xatolik");
        
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
      } else {
        throw new Error("Video yaratilmadi (link topilmadi)");
      }
    } catch (error: any) {
      console.error("Video Generation Error:", error);
      alert("Xatolik yuz berdi: " + (error.message || "Noma'lum xatolik"));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="h-full flex flex-col md:flex-row animate-fade-in bg-[#050505]">
      {/* Settings Panel */}
      <div className="w-full md:w-80 p-6 border-r border-white/5 space-y-8 flex flex-col bg-[#050505] z-10">
        <div className="space-y-3">
          <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Video Prompt</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Masalan: Quyosh botayotgan dengiz qirg'og'ida yugurayotgan bola, kinematik uslub..."
            className="w-full h-40 bg-[#0a0a0a] border border-white/5 rounded-2xl p-4 text-sm text-gray-200 focus:outline-none focus:border-blue-500/50 resize-none placeholder:text-gray-700 transition-all"
          />
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Sifat (Resolution)</label>
          <div className="grid grid-cols-2 gap-2">
            {['720p', '1080p'].map((res) => (
              <button
                key={res}
                onClick={() => setResolution(res)}
                className={`py-3 text-[10px] font-black uppercase tracking-widest rounded-xl border transition-all ${
                  resolution === res 
                    ? 'bg-blue-500/10 border-blue-500 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.15)]' 
                    : 'bg-[#0a0a0a] border-white/5 text-gray-600 hover:text-gray-300'
                }`}
              >
                {res}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={!prompt.trim() || isGenerating}
          className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-[0.3em] transition-all active:scale-95 shadow-xl ${
            prompt.trim() && !isGenerating
              ? 'bg-blue-600 text-white shadow-blue-600/30'
              : 'bg-[#111] text-gray-700 border border-white/5 cursor-not-allowed'
          }`}
        >
          {isGenerating ? 'YARATILMOQDA...' : 'VIDEO YARATISH'}
        </button>
        
        <p className="text-[9px] text-gray-600 font-medium text-center italic">
          * PRO foydalanuvchilar uchun cheksiz imkoniyat
        </p>
      </div>

      {/* Preview Area */}
      <div className="flex-1 p-8 flex items-center justify-center bg-[#020202]">
        <div className="relative w-full aspect-video max-w-4xl bg-[#080808] rounded-[40px] border border-white/5 flex flex-col items-center justify-center overflow-hidden group shadow-2xl">
          <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          
          {isGenerating ? (
            <div className="flex flex-col items-center gap-8 animate-fade-in">
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-4 border-blue-500/10 border-t-blue-500 animate-spin"></div>
                <SparklesIcon className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-blue-500 animate-pulse" />
              </div>
              <div className="text-center space-y-3">
                <p className="text-blue-500 font-black text-[12px] uppercase tracking-[0.6em] animate-pulse">RENDERLANMOQDA</p>
                <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">{status}</p>
              </div>
            </div>
          ) : videoUrl ? (
            <div className="w-full h-full animate-fade-in relative">
              <video 
                src={videoUrl} 
                controls 
                autoPlay 
                loop
                className="w-full h-full object-contain"
              />
              <div className="absolute top-6 left-6 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                <span className="text-[10px] font-black text-white uppercase tracking-widest">STUDIO AI RENDER</span>
              </div>
              <a 
                href={videoUrl} 
                download="studio-ai-video.mp4"
                className="absolute bottom-6 right-6 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-2xl transition-all hover:scale-105 active:scale-95 backdrop-blur-md"
              >
                VIDEOYNI YUKLAB OLISH
              </a>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-6">
              <div className="w-24 h-24 rounded-[32px] bg-[#111] flex items-center justify-center border border-white/5 mb-4 group-hover:scale-110 transition-transform shadow-inner">
                <VideoIcon className="w-12 h-12 text-gray-800" />
              </div>
              <div className="space-y-2 text-center">
                <h3 className="text-3xl font-black text-white italic tracking-tighter uppercase">VIDEO TUVAL</h3>
                <p className="text-sm text-gray-500 font-medium max-w-xs px-4">Kinematik AI videolarni yaratish uchun prompt kiriting</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoGeneration;

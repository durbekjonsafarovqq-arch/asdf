
import React, { useState } from 'react';
import { ChevronRightIcon } from './Icons';

interface Slide {
  title: string;
  content: string;
  design?: string;
}

interface SlideViewerProps {
  slides: Slide[];
  onClose: () => void;
}

const SlideViewer: React.FC<SlideViewerProps> = ({ slides, onClose }) => {
  const [currentIdx, setCurrentIdx] = useState(0);

  if (slides.length === 0) return null;

  const currentSlide = slides[currentIdx];

  const next = () => setCurrentIdx((prev) => (prev + 1) % slides.length);
  const prev = () => setCurrentIdx((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/95 backdrop-blur-2xl animate-fade-in p-4 md:p-10">
      {/* Background Decor */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 blur-[120px] rounded-full"></div>

      <div className="relative w-full max-w-5xl aspect-video bg-[#0d0d0f] border border-white/10 rounded-[40px] shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-10 border-b border-white/5 bg-white/5 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em]">Studio Presentation Mode</span>
          </div>
          <div className="flex items-center gap-4">
             <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">{currentIdx + 1} / {slides.length}</span>
             <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
             </button>
          </div>
        </div>

        {/* Slide Content */}
        <div className="flex-1 p-12 md:p-20 flex flex-col justify-center animate-fade-in" key={currentIdx}>
          <h2 className="text-4xl md:text-6xl font-black text-white mb-10 tracking-tighter leading-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
            {currentSlide.title}
          </h2>
          <div className="space-y-6">
            {currentSlide.content.split('\n').map((line, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="mt-2.5 w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
                <p className="text-xl md:text-2xl text-gray-300 font-medium leading-relaxed">
                  {line.replace(/^[-*]\s*/, '')}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Controls */}
        <div className="h-24 flex items-center justify-center gap-8 border-t border-white/5 px-10">
          <button 
            onClick={prev}
            className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all rotate-180"
          >
            <ChevronRightIcon className="w-5 h-5 text-white" />
          </button>
          
          <div className="flex gap-2">
            {slides.map((_, i) => (
              <div key={i} className={`h-1.5 transition-all duration-300 rounded-full ${i === currentIdx ? 'w-8 bg-indigo-500' : 'w-2 bg-white/10'}`}></div>
            ))}
          </div>

          <button 
            onClick={next}
            className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all"
          >
            <ChevronRightIcon className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
      
      {/* Bottom Hint */}
      <p className="absolute bottom-10 text-[10px] font-black text-gray-500 uppercase tracking-[0.5em]">
        Klaviatura strelkalari orqali ham boshqarish mumkin
      </p>
    </div>
  );
};

export default SlideViewer;

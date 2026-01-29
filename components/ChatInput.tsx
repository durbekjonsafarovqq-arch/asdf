
import React, { useState, useRef, useEffect } from 'react';
import { AttachmentIcon, UpIcon, SparklesIcon } from './Icons';

interface ChatInputProps {
  onSendMessage: (content: string, image?: string) => void;
  isLoading: boolean;
  isThinkingMode: boolean;
  isProUser: boolean;
  imageUsageCount: number;
  onToggleThinking: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ 
  onSendMessage, 
  isLoading, 
  isThinkingMode, 
  isProUser, 
  imageUsageCount,
  onToggleThinking 
}) => {
  const [input, setInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isImageLimitReached = !isProUser && imageUsageCount >= 5;

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isImageLimitReached) return;
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if ((input.trim() || selectedImage) && !isLoading) {
      onSendMessage(input.trim(), selectedImage || undefined);
      setInput('');
      setSelectedImage(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col items-center gap-4">
      {/* Floating Mode Toggle */}
      <button 
        onClick={onToggleThinking}
        className={`flex items-center gap-2 px-6 py-2.5 rounded-full border transition-all duration-500 backdrop-blur-xl ${
          isThinkingMode 
          ? 'bg-purple-500/10 border-purple-500/40 text-purple-400 shadow-[0_0_30px_rgba(168,85,247,0.15)]' 
          : 'bg-[#121214] border-white/5 text-gray-400 hover:border-white/10'
        }`}
      >
        <SparklesIcon className={`w-4 h-4 ${isThinkingMode ? 'animate-pulse text-purple-400' : 'text-gray-600'}`} />
        <span className="text-[11px] font-black uppercase tracking-[0.2em]">
          {isThinkingMode ? "STUDIO O1-REJIM" : "STANDART REJIM"}
        </span>
        <div className="w-px h-3 bg-white/10 mx-1"></div>
        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${isProUser ? 'bg-amber-500 text-black' : 'bg-white/5 text-gray-500'}`}>
          PRO
        </span>
      </button>

      <div className="w-full relative glass-container">
        {selectedImage && (
          <div className="absolute -top-24 left-6 animate-fade-in">
            <div className="relative group">
              <img src={selectedImage} className="h-20 w-20 object-cover rounded-2xl border border-white/20 shadow-2xl" />
              <button onClick={() => setSelectedImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg scale-0 group-hover:scale-100 transition-transform">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
          </div>
        )}

        <div className={`flex items-end gap-3 p-3 rounded-[32px] bg-[#121214]/80 backdrop-blur-2xl border transition-all duration-500 ${
          isLoading ? 'border-indigo-500/30 ring-2 ring-indigo-500/10' : 'border-white/5 focus-within:border-white/20 shadow-2xl'
        }`}>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
          
          <button 
            onClick={() => isImageLimitReached ? onToggleThinking() : fileInputRef.current?.click()}
            className={`p-3 rounded-2xl transition-all ${isImageLimitReached ? 'text-gray-800' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
          >
            <AttachmentIcon className="w-5 h-5" />
          </button>
          
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isThinkingMode ? "Murakkab savol bering..." : "Xabar yozing..."}
            className="flex-1 bg-transparent border-none py-3 text-[16px] text-gray-200 focus:ring-0 resize-none max-h-[200px] placeholder:text-gray-700"
            disabled={isLoading}
          />

          <button
            onClick={handleSubmit}
            disabled={(!input.trim() && !selectedImage) || isLoading}
            className={`p-3 rounded-2xl transition-all duration-300 ${
              (input.trim() || selectedImage) && !isLoading 
                ? (isThinkingMode ? 'bg-purple-600 text-white shadow-lg' : 'bg-white text-black shadow-lg')
                : 'bg-white/5 text-gray-700'
            }`}
          >
            {isLoading ? (
               <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <UpIcon className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
      
      <p className="text-[10px] text-gray-600 font-bold uppercase tracking-[0.3em] opacity-60">
        Studio Ultimate noto'g'ri javob berishi ham mumkin.
      </p>
    </div>
  );
};

export default ChatInput;

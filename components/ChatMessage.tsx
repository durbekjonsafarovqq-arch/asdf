
import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message, Role } from '../types';
import { UserIcon, SparklesIcon, FileIcon } from './Icons';

interface ChatMessageProps {
  message: Message;
  onViewSlides?: (content: string) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onViewSlides }) => {
  const isUser = message.role === Role.USER;
  const hasSlides = !isUser && message.content.includes('[SLIDE_START]');
  const [copied, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`w-full flex py-6 group ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex gap-5 max-w-[90%] md:max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className="flex-shrink-0">
          {isUser ? (
            <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center border border-white/5">
              <UserIcon className="w-5 h-5 text-gray-300" />
            </div>
          ) : (
            <div className="w-9 h-9 rounded-full studio-gradient flex items-center justify-center shadow-lg">
              <SparklesIcon className="w-5 h-5 text-white" />
            </div>
          )}
        </div>

        {/* Message Bubble */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className="flex items-center gap-2 mb-2 px-1">
             <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">
               {isUser ? 'Siz' : 'Studio Ultimate'}
             </span>
          </div>
          
          <div className={`relative px-6 py-4 rounded-3xl transition-all duration-300 ${
            isUser 
              ? 'bg-[#18181a] border border-white/10 text-white rounded-tr-none' 
              : 'bg-[#0a0a0c] border border-white/5 text-[#ececec] rounded-tl-none'
          }`}>
            {message.image && (
              <div className="mb-4 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                <img src={message.image} alt="Upload" className="max-w-full h-auto max-h-[400px]" />
              </div>
            )}

            <div className="prose prose-invert max-w-none text-[15px] leading-relaxed">
              {message.content ? (
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  components={{
                    pre: ({node, ...props}) => (
                      <div className="relative group/code my-4">
                        <button 
                          onClick={() => handleCopy(String(props.children))}
                          className="absolute top-3 right-3 opacity-0 group-hover/code:opacity-100 p-2 rounded-lg bg-white/10 text-[10px] font-black text-gray-400 hover:text-white transition-all z-20 backdrop-blur-md"
                        >
                          {copied ? 'COPIED!' : 'COPY'}
                        </button>
                        <pre className="!bg-[#050505] !rounded-2xl border border-white/5 p-6" {...props} />
                      </div>
                    )
                  }}
                >
                  {message.content.split('[SLIDE_START]')[0]}
                </ReactMarkdown>
              ) : (
                <div className="flex items-center gap-1.5 py-2">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                </div>
              )}
            </div>

            {/* Action Bar */}
            {!isUser && message.content && (
              <div className="mt-6 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleCopy(message.content)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white transition-all"
                  title="Nusxa olish"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/></svg>
                </button>
                {hasSlides && onViewSlides && (
                  <button 
                    onClick={() => onViewSlides(message.content)}
                    className="flex items-center gap-2 px-4 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-[11px] font-black uppercase tracking-widest border border-indigo-500/20 transition-all"
                  >
                    <FileIcon className="w-4 h-4" />
                    Slaydlarni ko'rish
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;

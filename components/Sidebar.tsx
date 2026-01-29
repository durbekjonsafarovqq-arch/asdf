
import React from 'react';
import { 
  LogoIcon, 
  ChatIcon, 
  ImageIcon, 
  ChevronRightIcon,
  PlusIcon,
  TrashIcon,
  FileIcon
} from './Icons';
import { Tab, ChatSession } from '../types';

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  isOpen: boolean;
  onToggle: () => void;
  isProUser: boolean;
  onOpenPayment: () => void;
  sessions: ChatSession[];
  currentSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  onClearSessions: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  isOpen,
  onToggle,
  isProUser,
  onOpenPayment,
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onClearSessions
}) => {
  const menuItems = [
    { id: 'chat', label: 'AI Chat Pro', icon: <ChatIcon className="w-4 h-4" />, pro: false },
    { id: 'image', label: 'Rasm Yaratish', icon: <ImageIcon className="w-4 h-4" />, pro: true },
  ];

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId as Tab);
    if (isOpen) onToggle(); // Mobile-da sidebar yopilishi uchun
  };

  return (
    <aside className={`fixed md:relative inset-y-0 left-0 w-64 bg-[#000000] border-r border-white/5 flex flex-col z-40 transition-all duration-300 transform ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
      <div className="p-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <LogoIcon className="w-7 h-7" />
          <span className="text-lg font-extrabold tracking-tighter text-white">STUDIO</span>
        </div>
        <button onClick={onToggle} className="text-gray-500 hover:text-white transition-colors md:hidden">
          <ChevronRightIcon className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <div className="px-3 mb-4">
        <button 
          onClick={() => {
            onNewChat();
            if (isOpen) onToggle();
          }}
          className="w-full h-11 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-xs font-black uppercase tracking-widest text-white transition-all active:scale-[0.97]"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Yangi Chat</span>
        </button>
      </div>

      <nav className="px-3 py-1 space-y-0.5">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleTabClick(item.id)}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-200 group relative ${
              activeTab === item.id 
                ? 'bg-white/5 text-white ring-1 ring-white/10' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className={`transition-colors ${activeTab === item.id ? 'text-indigo-400' : 'group-hover:text-indigo-400'}`}>
                {item.icon}
              </span>
              <span className="text-[14px] font-semibold">{item.label}</span>
            </div>
            {item.pro && !isProUser && (
              <span className="px-1.5 py-0.5 rounded bg-amber-500 text-[8px] font-black text-black shadow-[0_0_10px_rgba(245,158,11,0.3)]">PRO</span>
            )}
            {activeTab === item.id && (
              <div className="w-1 h-4 bg-indigo-500 rounded-full absolute -left-0.5"></div>
            )}
          </button>
        ))}
      </nav>

      {/* History Section */}
      {activeTab === 'chat' && (
        <div className="flex-1 flex flex-col overflow-hidden mt-6 px-3">
          <div className="flex items-center justify-between px-3.5 mb-2">
            <div className="flex items-center gap-2">
              <FileIcon className="w-3 h-3 text-gray-500" />
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Tarix</span>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                if(confirm("Barcha chatlarni tozalashni xohlaysizmi?")) onClearSessions();
              }}
              className="p-1.5 text-gray-600 hover:text-red-500 transition-colors rounded-lg hover:bg-red-500/10"
              title="Tozalash"
            >
              <TrashIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-1">
            {sessions.length === 0 ? (
              <div className="px-3.5 py-4 text-center">
                <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Hozircha chatlar yo'q</p>
              </div>
            ) : (
              sessions.map((session) => (
                <div 
                  key={session.id}
                  onClick={() => onSelectSession(session.id)}
                  className={`group w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl cursor-pointer transition-all ${
                    currentSessionId === session.id 
                      ? 'bg-indigo-500/10 text-white' 
                      : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                  }`}
                >
                  <span className="text-xs font-bold truncate max-w-[140px]">{session.title}</span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(session.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-600 hover:text-red-500 transition-all"
                  >
                    <TrashIcon className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <div className="p-5 mt-auto">
        <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-2">
          <div className="space-y-0.5">
            <p className="text-[9px] font-bold text-gray-500 tracking-widest uppercase">Obuna darajasi</p>
            <p className="text-xs font-extrabold text-white">{isProUser ? 'Ultimate Suite' : 'Free Professional'}</p>
          </div>
          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
            <div className={`h-full rounded-full studio-gradient transition-all duration-1000 ${isProUser ? 'w-full' : 'w-1/4'}`}></div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;


import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Message, Role, ChatSession, Tab } from './types';
import Sidebar from './components/Sidebar';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import ImageGeneration from './components/ImageGeneration';
import ImagePricing from './components/ImagePricing';
import PaymentModal from './components/PaymentModal';
import AuthModal from './components/AuthModal';
import SlideViewer from './components/SlideViewer';
import { generateStreamingResponse } from './services/gemini';
import { StudioIcon, UserIcon, TrashIcon, SparklesIcon } from './components/Icons';

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem('studio_sessions');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isThinkingMode, setIsThinkingMode] = useState(false);
  const [isProUser, setIsProUser] = useState(() => localStorage.getItem('studio_is_pro') === 'true');
  const [imageUsageCount, setImageUsageCount] = useState<number>(() => {
    const saved = localStorage.getItem('studio_image_count');
    return saved ? parseInt(saved, 10) : 0;
  });
  
  const [user, setUser] = useState<{name: string, email?: string} | null>(() => {
    const saved = localStorage.getItem('studio_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [authModal, setAuthModal] = useState<{isOpen: boolean, type: 'signin' | 'login'}>({ isOpen: false, type: 'signin' });
  const [paymentModal, setPaymentModal] = useState<{isOpen: boolean, planName: string, price: string}>({ isOpen: false, planName: '', price: '' });
  const [activeSlides, setActiveSlides] = useState<any[] | null>(null);
  const [showPricing, setShowPricing] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('studio_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('studio_is_pro', isProUser.toString());
  }, [isProUser]);

  useEffect(() => {
    localStorage.setItem('studio_image_count', imageUsageCount.toString());
  }, [imageUsageCount]);

  useEffect(() => {
    if (user) localStorage.setItem('studio_user', JSON.stringify(user));
    else localStorage.removeItem('studio_user');
  }, [user]);

  // Close profile menu on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentSession = sessions.find(s => s.id === currentSessionId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentSession?.messages, isLoading]);

  const handleSendMessage = async (content: string, image?: string) => {
    if (!user) {
      setAuthModal({ isOpen: true, type: 'signin' });
      return;
    }

    if (image && !isProUser && imageUsageCount >= 5) {
      handleOpenPayment('Pro Suite (Limit)', '50.00');
      return;
    }

    let targetSessionId = currentSessionId;
    if (!targetSessionId) {
      const newId = uuidv4();
      const newSession: ChatSession = {
        id: newId,
        title: content.slice(0, 30) || (image ? "Rasm tahlili" : "Yangi chat"),
        messages: [],
        createdAt: Date.now(),
      };
      setSessions(prev => [newSession, ...prev]);
      targetSessionId = newId;
      setCurrentSessionId(newId);
    }

    const userMessage: Message = { id: uuidv4(), role: Role.USER, content, image, timestamp: Date.now() };

    setSessions(prev => prev.map(s => s.id === targetSessionId ? {
      ...s,
      messages: [...s.messages, userMessage],
      title: s.messages.length === 0 ? (content.slice(0, 30) || "Yangi suhbat") : s.title
    } : s));

    if (image) setImageUsageCount(prev => prev + 1);
    setIsLoading(true);

    const modelMessageId = uuidv4();
    const initialModelMessage: Message = { id: modelMessageId, role: Role.MODEL, content: '', timestamp: Date.now() };

    setSessions(prev => prev.map(s => s.id === targetSessionId ? { ...s, messages: [...s.messages, initialModelMessage] } : s));

    try {
      const session = sessions.find(s => s.id === targetSessionId);
      const updatedMessages = [...(session?.messages || []), userMessage];
      
      await generateStreamingResponse(updatedMessages, (chunk) => {
        setSessions(prev => prev.map(s => {
          if (s.id === targetSessionId) {
            const lastMsg = s.messages[s.messages.length - 1];
            if (lastMsg.role === Role.MODEL) {
              return { ...s, messages: [...s.messages.slice(0, -1), { ...lastMsg, content: chunk }] };
            }
          }
          return s;
        }));
      }, isThinkingMode);
    } catch (error) {
      setSessions(prev => prev.map(s => s.id === targetSessionId ? {
        ...s,
        messages: [...s.messages.slice(0, -1), { ...s.messages[s.messages.length-1], content: "Xatolik yuz berdi. Iltimos qayta urinib ko'ring." }]
      } : s));
    } finally {
      setIsLoading(false);
    }
  };

  const handleParseSlides = (content: string) => {
    const slideBlocks = content.split('[SLIDE_START]');
    const parsedSlides = slideBlocks.slice(1).map(block => {
      const cleanBlock = block.split('[SLIDE_END]')[0];
      const titleMatch = cleanBlock.match(/Title:\s*(.*)/);
      const contentMatch = cleanBlock.match(/Content:\s*([\s\S]*?)(?=Design:|$)/);
      const designMatch = cleanBlock.match(/Design:\s*(.*)/);
      return {
        title: titleMatch ? titleMatch[1].trim() : 'Sarlavhasiz Slayd',
        content: contentMatch ? contentMatch[1].trim() : '',
        design: designMatch ? designMatch[1].trim() : 'modern'
      };
    });
    setActiveSlides(parsedSlides);
  };

  const handleOpenPayment = (planName: string, price: string) => setPaymentModal({ isOpen: true, planName, price });

  const handleLogout = () => {
    setUser(null);
    setProfileMenuOpen(false);
    localStorage.removeItem('studio_user');
    setCurrentSessionId('');
    setActiveTab('chat');
  };

  return (
    <div className="flex h-screen bg-[#050505] text-white overflow-hidden">
      <Sidebar 
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setShowPricing(tab === 'image' && !isProUser);
        }}
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        isProUser={isProUser}
        onOpenPayment={() => {
            setActiveTab('image');
            setShowPricing(true);
        }}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={(id) => { setCurrentSessionId(id); setActiveTab('chat'); }}
        onNewChat={() => { setCurrentSessionId(''); setActiveTab('chat'); }}
        onDeleteSession={(id) => { setSessions(prev => prev.filter(s => s.id !== id)); if (currentSessionId === id) setCurrentSessionId(''); }}
        onClearSessions={() => { setSessions([]); setCurrentSessionId(''); }}
      />

      <main className="flex-1 flex flex-col relative h-full">
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-white/5 z-20 flex-shrink-0 glass">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="md:hidden text-gray-400 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"/></svg>
            </button>
            <span className="text-[10px] font-black tracking-[0.4em] text-indigo-400 uppercase">
              STUDIO {isProUser ? 'ULTIMATE' : 'PRO'}
            </span>
          </div>
          
          <div className="flex items-center gap-4 relative" ref={profileRef}>
            {user ? (
              <>
                <button 
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  className="flex items-center gap-3 hover:bg-white/10 p-1.5 pr-4 rounded-full transition-all group active:scale-95 bg-white/5 border border-white/5"
                >
                  <div className="w-8 h-8 rounded-full studio-gradient flex items-center justify-center text-[12px] font-black shadow-lg">
                    {user.name[0].toUpperCase()}
                  </div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-gray-300 group-hover:text-white transition-colors">
                    {user.name}
                  </span>
                  <svg className={`w-3 h-3 text-gray-600 transition-transform duration-300 ${profileMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>

                {/* Profile Dropdown */}
                {profileMenuOpen && (
                  <div className="absolute top-14 right-0 w-72 bg-[#0d0d0f] border border-white/10 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] p-3 animate-fade-in z-[100] backdrop-blur-3xl">
                    <div className="px-4 py-4 border-b border-white/5 mb-2">
                      <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Profilingiz Ma'lumotlari</p>
                      <div className="flex items-center gap-3 mt-2">
                         <div className="w-10 h-10 rounded-xl studio-gradient flex items-center justify-center text-sm font-black">{user.name[0].toUpperCase()}</div>
                         <div className="flex flex-col overflow-hidden">
                           <p className="text-sm font-bold text-white truncate">{user.name}</p>
                           <p className="text-[10px] text-gray-500 truncate">{user.email || 'Hozircha email kiritilmagan'}</p>
                         </div>
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 rounded-xl transition-colors text-xs font-bold text-gray-400 hover:text-white">
                        <UserIcon className="w-4 h-4" />
                        Shaxsiy ma'lumotlar
                      </button>
                      
                      <button 
                        onClick={() => {
                          setActiveTab('image');
                          setShowPricing(true);
                          setProfileMenuOpen(false);
                        }}
                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 rounded-xl transition-colors text-xs font-bold text-gray-400 hover:text-white"
                      >
                        <div className="flex items-center gap-3">
                          <SparklesIcon className="w-4 h-4 text-amber-500" />
                          Tarifni Yangilash
                        </div>
                        <span className="bg-amber-500/10 text-amber-500 text-[8px] font-black px-1.5 py-0.5 rounded border border-amber-500/20">PRO</span>
                      </button>
                    </div>

                    <div className="h-px bg-white/5 my-2"></div>
                    
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-500/10 rounded-xl transition-colors text-xs font-bold text-red-500/80 hover:text-red-400"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                      Tizimdan Chiqish
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center gap-3">
                <button onClick={() => setAuthModal({ isOpen: true, type: 'login' })} className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-white transition-colors">Kirish</button>
                <button onClick={() => setAuthModal({ isOpen: true, type: 'signin' })} className="px-5 py-2 text-[10px] font-black uppercase tracking-widest text-white studio-gradient rounded-full shadow-lg active:scale-95 transition-all">Ro'yxatdan o'tish</button>
              </div>
            )}
          </div>
        </header>

        {/* Main Content Area */}
        <div className="flex-1 relative overflow-hidden">
          {activeTab === 'chat' ? (
            <div className="absolute inset-0 flex flex-col">
              <div className="flex-1 overflow-y-auto scroll-smooth pb-48 scrollbar-hide">
                {(!currentSession || currentSession.messages.length === 0) ? (
                  <div className="h-full flex flex-col items-center justify-center p-6 space-y-10 animate-fade-in max-w-4xl mx-auto text-center">
                    <div className="relative">
                      <div className="absolute inset-0 bg-indigo-500 blur-[120px] opacity-10"></div>
                      <StudioIcon className="relative w-24 h-24" />
                    </div>
                    <div className="space-y-4">
                      <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-tight">
                        Sizga qanday <span className="text-transparent bg-clip-text studio-gradient">yordam</span> beray?
                      </h1>
                      <p className="text-gray-500 font-medium text-lg italic max-w-md mx-auto">
                        Studio Ultimate — ChatGPT dan kuchliroq, tezroq va mukammalroq.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl px-4">
                      {[
                        { label: "O'zbek tili tarixi haqida prezentatsiya", cat: "Slayd" },
                        { label: "React-da dark mode qanday qilinadi?", cat: "Kod" },
                        { label: "Odamning ichki organlari rasmini yarat", cat: "Ijod" },
                        { label: "Insho yozishga yordam ber", cat: "Akademik" }
                      ].map((item, i) => (
                        <button key={i} onClick={() => handleSendMessage(item.label)} className="group p-5 bg-[#0d0d0f] hover:bg-[#121215] border border-white/5 rounded-2xl transition-all text-left active:scale-[0.98]">
                          <p className="text-[9px] font-black text-indigo-400 uppercase mb-1 tracking-widest">{item.cat}</p>
                          <p className="text-sm font-bold text-gray-300 group-hover:text-white transition-colors">{item.label}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col w-full max-w-4xl mx-auto py-10 px-4">
                    {currentSession.messages.map(msg => (
                      <ChatMessage key={msg.id} message={msg} onViewSlides={handleParseSlides} />
                    ))}
                    <div ref={messagesEndRef} className="h-4" />
                  </div>
                )}
              </div>
              <div className="absolute bottom-0 left-0 right-0 pt-10 pb-16 bg-gradient-to-t from-[#050505] via-[#050505] to-transparent z-10 px-4">
                <ChatInput 
                  onSendMessage={handleSendMessage} 
                  isLoading={isLoading} 
                  isThinkingMode={isThinkingMode}
                  isProUser={isProUser}
                  imageUsageCount={imageUsageCount}
                  onToggleThinking={() => {
                      if (isProUser) setIsThinkingMode(!isThinkingMode);
                      else {
                          setActiveTab('image');
                          setShowPricing(true);
                      }
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="absolute inset-0">
              {showPricing ? <ImagePricing onSubscribe={handleOpenPayment} /> : <ImageGeneration />}
            </div>
          )}
        </div>
      </main>

      <PaymentModal 
        isOpen={paymentModal.isOpen} 
        onClose={() => setPaymentModal({ ...paymentModal, isOpen: false })} 
        onSuccess={() => { setIsProUser(true); setIsThinkingMode(true); setShowPricing(false); setPaymentModal(p => ({...p, isOpen: false})); }} 
        planName={paymentModal.planName} price={paymentModal.price} 
      />
      <AuthModal 
        isOpen={authModal.isOpen} 
        type={authModal.type} 
        onClose={() => setAuthModal({ ...authModal, isOpen: false })} 
        onSuccess={(name) => setUser({ name, email: `${name.toLowerCase()}@studio.pro` })} 
      />
      {activeSlides && <SlideViewer slides={activeSlides} onClose={() => setActiveSlides(null)} />}
    </div>
  );
};

export default App;

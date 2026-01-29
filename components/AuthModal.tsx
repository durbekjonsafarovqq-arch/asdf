
import React, { useState } from 'react';

interface AuthModalProps {
  isOpen: boolean;
  type: 'signin' | 'login';
  onClose: () => void;
  onSuccess: (name: string) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, type, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: ''
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate auth success
    onSuccess(formData.firstName || formData.email.split('@')[0]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-[420px] bg-[#0d0d0f] border border-white/10 rounded-[32px] p-8 shadow-[0_0_80px_rgba(0,0,0,0.5)]">
        {/* Close */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-gray-500 hover:text-white transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-white mb-2 tracking-tight">
            {type === 'signin' ? 'Hisob Yarating' : 'Xush Kelibsiz'}
          </h2>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">
            {type === 'signin' ? 'Studio Pro Suite a\'zosi bo\'ling' : 'Hisobingizga kiring'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'signin' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Ism</label>
                <input 
                  type="text" 
                  required
                  placeholder="Ali"
                  className="w-full h-12 bg-[#161618] border border-white/5 rounded-xl px-4 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-all"
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Familiya</label>
                <input 
                  type="text" 
                  required
                  placeholder="Valiyev"
                  className="w-full h-12 bg-[#161618] border border-white/5 rounded-xl px-4 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-all"
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Email</label>
            <input 
              type="email" 
              required
              placeholder="example@mail.com"
              className="w-full h-12 bg-[#161618] border border-white/5 rounded-xl px-4 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-all"
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          {type === 'login' && (
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Parol</label>
              <input 
                type="password" 
                required
                placeholder="••••••••"
                className="w-full h-12 bg-[#161618] border border-white/5 rounded-xl px-4 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-all"
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>
          )}

          <button 
            type="submit"
            className="w-full h-12 studio-gradient text-white rounded-xl font-black text-[13px] uppercase tracking-widest shadow-lg transition-all active:scale-[0.98] mt-4"
          >
            {type === 'signin' ? 'Ro\'yxatdan O\'tish' : 'Kirish'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-[11px] text-gray-600 font-medium">
            Tizimga kirish orqali siz xizmat ko'rsatish shartlariga rozilik bildirasiz.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;

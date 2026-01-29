
import React from 'react';
import { SparklesIcon } from './Icons';

interface ImagePricingProps {
  onSubscribe: (planName: string, price: string) => void;
}

const ImagePricing: React.FC<ImagePricingProps> = ({ onSubscribe }) => {
  const plans = [
    {
      id: 'weekly',
      name: "HAFTALIK",
      price: "9.99",
      period: "haftalik",
      features: ["Cheksiz rasm yaratish", "4K sifat", "Barcha nisbatlar", "Reklamasiz"],
      color: "border-white/10 bg-[#0a0a0a]",
      accent: "text-gray-400",
      button: "bg-white text-black",
      badge: null
    },
    {
      id: 'monthly',
      name: "OYLIK PRO",
      price: "50.00",
      period: "oylik",
      features: ["Premium Gemini 3 Pro", "Tezkor render", "Shaxsiy galereya", "VIP qo'llab-quvvatlash"],
      color: "border-indigo-500/50 bg-[#0a0a0c] shadow-[0_0_50px_rgba(99,102,241,0.15)]",
      accent: "text-indigo-400",
      button: "studio-gradient text-white",
      badge: "ENG OMMABOP",
      popular: true
    },
    {
      id: 'yearly',
      name: "YILLIK",
      price: "199.99",
      period: "yillik",
      features: ["Barcha Pro funksiyalar", "Cheksiz foydalanish", "Yangi modellarga erta kirish", "50% TEJAMKORLIK"],
      color: "border-amber-500/30 bg-[#0c0a06]",
      accent: "text-amber-500",
      button: "bg-amber-500 text-black",
      badge: "ENG TEJAMKOR"
    }
  ];

  return (
    <div className="h-full w-full overflow-y-auto bg-[#050505] p-8 md:p-16 animate-fade-in custom-scrollbar">
      <div className="max-w-6xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-4">
            <SparklesIcon className="w-3 h-3 text-indigo-400" />
            <span className="text-[10px] font-black text-indigo-400 tracking-widest uppercase">Studio Creative Suite</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-none">
            TASAVVURINGIZNI <br /> <span className="text-transparent bg-clip-text studio-gradient">CHEKSIZ QILING</span>
          </h1>
          <p className="text-gray-500 text-lg font-medium max-w-2xl mx-auto">
            Professional darajada rasm yaratish uchun o'zingizga mos tarifni tanlang. 
            Barcha tariflar cheksiz imkoniyatlarni taqdim etadi.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div 
              key={plan.id}
              className={`relative rounded-[40px] border p-10 flex flex-col transition-all duration-500 hover:scale-[1.02] ${plan.color}`}
            >
              {plan.badge && (
                <div className={`absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest shadow-xl whitespace-nowrap ${
                  plan.popular ? 'bg-indigo-600 text-white' : 'bg-amber-500 text-black'
                }`}>
                  {plan.badge}
                </div>
              )}

              <div className="mb-10 text-center md:text-left">
                <p className={`text-[11px] font-black tracking-[0.3em] uppercase mb-4 ${plan.accent}`}>{plan.name}</p>
                <div className="flex items-baseline justify-center md:justify-start gap-1">
                  <span className="text-6xl font-black text-white">${plan.price}</span>
                  <span className="text-gray-600 font-bold text-sm">/{plan.period}</span>
                </div>
              </div>

              <ul className="flex-1 space-y-5 mb-12">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-semibold text-gray-400 group">
                    <div className={`w-1.5 h-1.5 rounded-full ${plan.popular ? 'bg-indigo-500' : 'bg-gray-700'}`}></div>
                    {feature}
                  </li>
                ))}
              </ul>

              <button 
                onClick={() => onSubscribe(plan.name, plan.price)}
                className={`w-full py-5 rounded-[24px] font-black text-[13px] uppercase tracking-[0.2em] transition-all active:scale-[0.96] shadow-2xl ${plan.button}`}
              >
                OBUNA BO'LISH
              </button>
            </div>
          ))}
        </div>

        <p className="text-center text-[10px] text-gray-700 font-bold uppercase tracking-[0.4em]">
          Xavfsiz to'lov • Istalgan vaqtda bekor qilish • Studio Pro Kafolati
        </p>
      </div>
    </div>
  );
};

export default ImagePricing;

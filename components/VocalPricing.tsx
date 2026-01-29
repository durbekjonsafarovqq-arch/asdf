
import React from 'react';

interface VocalPricingProps {
  onSubscribe: (planName: string, price: string) => void;
}

const VocalPricing: React.FC<VocalPricingProps> = ({ onSubscribe }) => {
  const plans = [
    {
      name: "Basic",
      price: "19",
      features: ["Standard Ovozlar", "5000 belgi/oy", "Oddiy sifat"],
      buttonColor: "bg-white text-black",
      isHighlighted: false
    },
    {
      name: "Creator",
      price: "49",
      features: ["HD Ovozlar", "100,000 belgi/oy", "Ko'p tilli qo'llab-quvvatlash", "Hissiyotli ohang"],
      buttonColor: "bg-gradient-to-r from-purple-500 to-pink-500 text-white",
      isHighlighted: true,
      highlightText: "ENG OMMABOP"
    },
    {
      name: "Business",
      price: "199",
      features: ["Studio Sifati", "Cheksiz belgi", "Klonlash imkoniyati", "Priority Support"],
      buttonColor: "bg-white text-black",
      isHighlighted: false
    }
  ];

  return (
    <div className="min-h-full flex flex-col items-center py-16 md:py-24 px-8 animate-fade-in bg-[#050505]">
      <div className="text-center mb-16 space-y-4">
        <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight">
          Vokal <span className="text-purple-500">PRO</span> Suite
        </h1>
        <p className="text-gray-400 font-medium text-lg">
          Haqiqiy inson ovozlaridan foydalanish uchun tarifni tanlang.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl w-full">
        {plans.map((plan, idx) => (
          <div 
            key={idx}
            className={`relative p-10 rounded-[40px] border flex flex-col transition-all duration-300 ${
              plan.isHighlighted 
                ? 'bg-[#0a0a0a] border-purple-500/50 shadow-[0_0_50px_rgba(168,85,247,0.15)] ring-1 ring-purple-500/30' 
                : 'bg-[#0a0a0a] border-white/5 hover:border-white/10'
            }`}
          >
            {plan.highlightText && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-purple-500 text-[10px] font-black text-white px-4 py-1.5 rounded-full shadow-lg uppercase tracking-widest whitespace-nowrap">
                {plan.highlightText}
              </div>
            )}

            <div className="mb-8">
              <h3 className="text-2xl font-bold text-white mb-4">{plan.name}</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-black text-white">${plan.price}</span>
                <span className="text-gray-500 font-bold text-sm">/oylik</span>
              </div>
            </div>

            <ul className="flex-1 space-y-5 mb-10">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-center gap-3 text-[15px] font-medium text-gray-300">
                  <svg className={`w-5 h-5 ${plan.isHighlighted ? 'text-purple-500' : 'text-gray-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>

            <button 
              onClick={() => onSubscribe(plan.name, plan.price)}
              className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all active:scale-[0.97] shadow-xl ${plan.buttonColor}`}
            >
              SOTIB OLISH
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VocalPricing;


import React, { useState } from 'react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  planName: string;
  price: string;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, onSuccess, planName, price }) => {
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvc, setCvc] = useState('');
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const cardPrefixes: Record<string, string> = {
    'VISA': '4000',
    'MASTERCARD': '5400',
    'HUMO': '9860',
    'UZCARD': '8600'
  };

  const handleCardTypeSelect = (type: string) => {
    setSelectedType(type);
    const prefix = cardPrefixes[type];
    setCardNumber(prefix + ' ');
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    return parts.length ? parts.join(' ') : v;
  };

  const handleCardInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedValue = formatCardNumber(e.target.value);
    setCardNumber(formattedValue.substring(0, 19));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/[^0-9]/g, '');
    if (value.length > 4) value = value.substring(0, 4);
    
    if (value.length > 2) {
      value = value.substring(0, 2) + '/' + value.substring(2);
    }
    setExpiryDate(value);
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setCvc(value.substring(0, 3)); // Usually 3 digits for these card types
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl animate-fade-in">
      <div className="relative w-full max-w-[480px] bg-[#0d1117] border border-white/5 rounded-[40px] p-10 shadow-[0_0_100px_rgba(0,0,0,0.8)] overflow-hidden">
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-8 right-8 text-gray-700 hover:text-white transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="text-center mb-10">
          <h2 className="text-[38px] font-black text-white mb-2 tracking-tight">Karta Tanlang</h2>
          <p className="text-[11px] font-black text-gray-600 uppercase tracking-[0.4em]">
            {planName} — ${price}
          </p>
        </div>

        {/* Card Type Selection */}
        <div className="grid grid-cols-2 gap-3 mb-12">
          {Object.keys(cardPrefixes).map((card) => (
            <button 
              key={card} 
              onClick={() => handleCardTypeSelect(card)}
              className={`h-16 bg-[#161b22] border rounded-2xl flex items-center justify-center transition-all group ${
                selectedType === card ? 'border-blue-600 bg-blue-600/5' : 'border-white/5 hover:border-white/10'
              }`}
            >
              <span className={`text-[12px] font-black tracking-[0.2em] transition-colors ${
                selectedType === card ? 'text-blue-500' : 'text-gray-600 group-hover:text-white'
              }`}>
                {card}
              </span>
            </button>
          ))}
        </div>

        <div className="space-y-8">
          {/* Card Number */}
          <div className="space-y-3">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Karta Raqami</label>
              <button className="text-[10px] font-black text-blue-500 uppercase tracking-widest hover:text-blue-400 transition-colors">Karta</button>
            </div>
            <div className="relative">
              <input 
                type="text" 
                value={cardNumber}
                onChange={handleCardInputChange}
                placeholder="0000 0000 0000 0000"
                className="w-full h-16 bg-[#161b22] border border-white/5 rounded-2xl px-8 text-[22px] mono text-white placeholder:text-gray-800 focus:outline-none focus:border-blue-600/50 transition-all tracking-[0.15em]"
              />
            </div>
          </div>

          {/* Expiry and CVC */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest px-1">Muddati</label>
              <input 
                type="text" 
                value={expiryDate}
                onChange={handleExpiryChange}
                placeholder="MM/YY"
                maxLength={5}
                className="w-full h-16 bg-[#161b22] border border-white/5 rounded-2xl px-8 text-xl mono text-white placeholder:text-gray-800 focus:outline-none focus:border-blue-600/50 transition-all tracking-wider"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest px-1">CVC / CVV</label>
              <input 
                type="password" 
                value={cvc}
                onChange={handleCvcChange}
                placeholder="***"
                maxLength={3}
                className="w-full h-16 bg-[#161b22] border border-white/5 rounded-2xl px-8 text-xl mono text-white placeholder:text-gray-800 focus:outline-none focus:border-blue-600/50 transition-all tracking-widest"
              />
            </div>
          </div>

          {/* Card Holder */}
          <div className="space-y-3">
            <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest px-1">Karta Egasi</label>
            <input 
              type="text" 
              placeholder="ISM FAMILIYA"
              className="w-full h-16 bg-[#161b22] border border-white/5 rounded-2xl px-8 text-[14px] font-black text-white placeholder:text-gray-800 focus:outline-none focus:border-blue-600/50 transition-all uppercase tracking-[0.15em]"
            />
          </div>

          {/* Pay Button */}
          <button 
            onClick={onSuccess}
            className="w-full h-16 bg-[#2563eb] hover:bg-[#3b82f6] text-white rounded-[24px] font-black text-[15px] uppercase tracking-[0.3em] transition-all active:scale-[0.98] shadow-[0_8px_30px_rgb(37,99,235,0.2)] mt-8"
          >
            TO'LOV: ${price}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;

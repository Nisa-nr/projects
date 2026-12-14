import React, { useState } from 'react';
import { X, Ruler, Sparkles, Check, Baby } from 'lucide-react';
import { SIZE_CHART } from '../data/aeoData';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ isOpen, onClose }) => {
  const [calcWeight, setCalcWeight] = useState<string>('');
  const [calcHeight, setCalcHeight] = useState<string>('');
  const [suggestedSize, setSuggestedSize] = useState<string | null>(null);

  if (!isOpen) return null;

  const calculateSize = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(calcWeight);
    const h = parseFloat(calcHeight);

    if (isNaN(w) && isNaN(h)) return;

    if (h <= 62 || w <= 5.5) {
      setSuggestedSize('0 - 3 Ay (50-62 cm / 3-5.5 kg)');
    } else if (h <= 68 || w <= 7.5) {
      setSuggestedSize('3 - 6 Ay (62-68 cm / 5.5-7.5 kg)');
    } else if (h <= 76 || w <= 9.5) {
      setSuggestedSize('6 - 12 Ay (68-76 cm / 7.5-9.5 kg)');
    } else if (h <= 86 || w <= 11.5) {
      setSuggestedSize('12 - 18 Ay (76-86 cm / 9.5-11.5 kg)');
    } else if (h <= 92 || w <= 13.0) {
      setSuggestedSize('18 - 24 Ay (86-92 cm / 11.5-13.0 kg)');
    } else if (h <= 98 || w <= 15.0) {
      setSuggestedSize('2 - 3 Yaş (92-98 cm / 13-15 kg)');
    } else if (h <= 104 || w <= 17.5) {
      setSuggestedSize('3 - 4 Yaş (98-104 cm / 15-17.5 kg)');
    } else if (h <= 116 || w <= 22.0) {
      setSuggestedSize('5 - 6 Yaş (104-116 cm / 17.5-22 kg)');
    } else {
      setSuggestedSize('7 - 8 Yaş (116-128 cm / 22-27 kg)');
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-7 shadow-2xl border border-slate-100 my-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center">
            <Ruler className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Bebek & Çocuk Beden Rehberi
            </h2>
            <p className="text-xs text-slate-500">
              Boy ve kilo ölçülerine göre en doğru bedeni hesaplayın.
            </p>
          </div>
        </div>

        {/* Boy ve kilo girince beden öneren kısım */}
        <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 mb-5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 mb-2">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Akıllı Beden Önerici</span>
          </div>

          <form onSubmit={calculateSize} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Bebeğin Boyu (cm)
              </label>
              <input
                type="number"
                placeholder="Örn: 72"
                value={calcHeight}
                onChange={(e) => setCalcHeight(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Bebeğin Kilosu (kg)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="Örn: 8.5"
                value={calcWeight}
                onChange={(e) => setCalcWeight(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500"
              />
            </div>
            <button
              type="submit"
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-3 rounded-xl text-xs transition-colors cursor-pointer"
            >
              Bedeni Hesapla
            </button>
          </form>

          {suggestedSize && (
            <div className="mt-3 p-2.5 bg-emerald-100/70 border border-emerald-300 rounded-xl text-xs flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-700 shrink-0" />
              <div>
                <span className="font-bold text-emerald-950">Önerilen Beden: </span>
                <span className="font-extrabold text-emerald-800">{suggestedSize}</span>
              </div>
            </div>
          )}
        </div>

        {/* Beden tablosu */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Yaş / Ay</th>
                <th className="py-2.5 px-3">Boy</th>
                <th className="py-2.5 px-3">Kilo</th>
                <th className="py-2.5 px-3">Göğüs</th>
                <th className="py-2.5 px-3">Bel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SIZE_CHART.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-2 px-3 font-bold text-slate-900">{item.age}</td>
                  <td className="py-2 px-3 text-slate-600">{item.height}</td>
                  <td className="py-2 px-3 text-slate-600">{item.weight}</td>
                  <td className="py-2 px-3 text-slate-500">{item.chest}</td>
                  <td className="py-2 px-3 text-slate-500">{item.waist}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-slate-400 mt-3 text-center">
          * İki beden arasında kaldıysanız, bebeğin büyüme payını gözeterek bir üst bedeni seçmenizi tavsiye ederiz.
        </p>
      </div>
    </div>
  );
};

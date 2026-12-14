import React from 'react';
import { BookOpen, Check, Feather, Shield, Zap, Sparkles } from 'lucide-react';

export const AeoArticleSection: React.FC = () => {
  return (
    <section className="py-12 sm:py-16 bg-slate-50/70 border-t border-slate-200/70">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 text-xs font-bold px-3 py-1 rounded-full mb-2">
            <BookOpen className="w-3.5 h-3.5 text-amber-700" />
            <span>Bilgi Merkezi</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Ebeveynler İçin Bilinçli Alışveriş Rehberi
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            Doğru mont ve tişört seçimi için bilmeniz gereken pratik kriterler.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 1. yazı: Bebek montu nasıl seçilir? */}
          <article className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 flex items-center justify-center mb-4">
              <Shield className="w-5 h-5" />
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3 leading-snug">
              Bebek Montu Nasıl Seçilir? Ebeveynler İçin 4 Kriter
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              Kış aylarında ebeveynlerin en çok tereddüt ettiği konuların başında bebek montu seçimi gelir. Bebeklerin ısı regülasyon mekanizmaları yetişkinler kadar gelişmemiştir; bu nedenle montun aşırı terletmemesi en kritik unsurdur.
            </p>

            <ul className="space-y-2.5 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>%100 Pamuk Astar:</strong> Bebeğin cildine temas eden astar naylon değil, doğal pamuk olmalıdır. Terletmeyi önler.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Çene Koruyucu Kumaş:</strong> Fermuarın bebeğin hassas boyun ve çene derisine değip çizmesini engeller.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Ağırlık Yapmayan Dolgu:</strong> Bebeğin hareket etmesini zorlaştırmayan hafif termal dolgu tercih edilmelidir.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Rüzgar Geçirmez Dış Yüzey:</strong> Su itici ve rüzgar kıran mikro dokuma ile soğuk hava kilitlenir.</span>
              </li>
            </ul>
          </article>

          {/* 2. yazı: En rahat pamuklu çocuk tişörtü */}
          <article className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center mb-4">
              <Feather className="w-5 h-5" />
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3 leading-snug">
              En Rahat Pamuklu Çocuk Tişörtü Nasıl Olmalıdır?
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              Aktif oyun çağındaki çocuklar için doğru tişört seçimi kaşıntıyı, cilt tahrişini ve aşırı terlemeyi önler. Taranmış penye pamuk lifleri uzun lif yapısıyla en yüksek nefes alabilirliği sağlar.
            </p>

            <ul className="space-y-2.5 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Dikişsiz Termo-Baskı Etiket:</strong> Enseyi çizen dikili kumaş etiketler yerine doğrudan kumaşa basılan doğal etiketler tercih edilmelidir.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>%5 Elastan Desteği:</strong> Baştan rahatça geçebilmesi ve çocuğun kendi kendine giyinebilmesi için doğal esneklik şarttır.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>GOTS Onaylı Organik Boyama:</strong> Ağır metal, fitalat ve kanserojen boyar maddeler barındırmayan ekolojik sertifikalı renkler.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Çift İğne Güçlendirilmiş Yaka:</strong> Çok sayıda yıkamada dahi boyun bölgesinin sarkmasını ve deforme olmasını önler.</span>
              </li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
};

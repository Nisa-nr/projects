import React, { useState } from 'react';
import { BookOpen, Sparkles, Droplets, Sun, Scissors, Apple, ChevronDown, ChevronUp } from 'lucide-react';

export const ArticleSection: React.FC = () => {
  const [expanded, setExpanded] = useState<boolean>(false);

  return (
    <section id="makale" className="py-24 bg-[#140205] text-[#FFF5F5] border-t border-[#740E20]/30 relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-sans tracking-[0.25em] text-[#DCB3B9] uppercase font-semibold">
            <span>Editoryal Botanik Rehberi</span>
            <span aria-hidden="true">·</span>
            <span>Atölye Notları</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl text-[#FFF5F5] font-normal tracking-tight">
            Üçüncü Dalga Çiçekçilik &amp; Kondisyonlama Sanatı
          </h2>

          <p className="font-serif italic text-lg sm:text-xl text-[#DCB3B9]">
            "Bir çiçeğin vazodaki ömrü, ona gösterdiğiniz saygının yansımasıdır."
          </p>

          <div className="flex items-center justify-center gap-3 text-xs font-sans text-[#DCB3B9]/70 pt-2">
            <span>Yazar: Petal &amp; Co. Baş Tasarımcısı</span>
            <span aria-hidden="true">&middot;</span>
            <span>Okuma Süresi: 3 Dakika</span>
            <span aria-hidden="true">&middot;</span>
            <span>Kütahya Atölyesi</span>
          </div>
        </div>

        
        <div className="bg-[#280409] border border-[#740E20]/40 rounded-2xl p-6 sm:p-10 space-y-8 shadow-xl">
          <div className="space-y-4 font-sans text-xs sm:text-sm text-[#F6E4E7]/90 leading-relaxed">
            <p className="first-letter:font-serif first-letter:text-5xl first-letter:font-normal first-letter:mr-3 first-letter:float-left first-letter:text-[#D1A354]">
              Geleneksel çiçekçilikte çiçekler sadece bir ambalaj nesnesidir; günlerce susuz bekletilir, yaprakları klorlu sularda havasız bırakılır ve kalın parıltılı naylonlara sarılarak canlılığı boğulur. <strong>Third-Wave (Üçüncü Dalga) Çiçekçilik</strong> ise tıpkı nitelikli kahve akımı gibi tohumun coğrafyasına, hasat saatine ve çiçeğin hücresel anatomisine saygı duyar.
            </p>
            <p>
              Kütahya merkezdeki atölyemizde her çiçeğin vazoda en az 10-14 gün boyunca aynı dirilikte açmasını sağlayan botanik kondisyonlama protokolünü ve evde uygulayabileceğiniz 4 altın kuralı paylaşıyoruz.
            </p>
          </div>

          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            
            {/* 1 */}
            <div className="p-5 rounded-xl bg-[#140205] border border-[#740E20]/40 space-y-2.5">
              <div className="flex items-center gap-3 text-[#D1A354]">
                <Scissors className="w-4 h-4" />
                <h4 className="font-serif text-lg text-[#FFF5F5]">1. 45 Derecelik Açıyla Sap Kesimi</h4>
              </div>
              <p className="text-xs font-sans text-[#DCB3B9] leading-relaxed">
                Sapları düz değil, keskin bir çiçek makasıyla 45° açıyla suyun altında kesin. Düz kesim yapıldığında sap vazo tabanına yapışarak su iletimini tıkar. Eğimli kesim ise su emilim yüzeyini iki katına çıkarır.
              </p>
            </div>

            {/* 2 */}
            <div className="p-5 rounded-xl bg-[#140205] border border-[#740E20]/40 space-y-2.5">
              <div className="flex items-center gap-3 text-[#D1A354]">
                <Droplets className="w-4 h-4" />
                <h4 className="font-serif text-lg text-[#FFF5F5]">2. Su Temizliği &amp; Yaprak İzolasyonu</h4>
              </div>
              <p className="text-xs font-sans text-[#DCB3B9] leading-relaxed">
                Su seviyesinin altında kalan hiçbir yaprak olmamalıdır. Suya değen yapraklar saatler içinde çürüyerek bakteri kolonileri oluşturur ve çiçeğin damarlarını tıkar. Vazodaki suyu 2 günde bir tazeleyin.
              </p>
            </div>

            {/* 3 */}
            <div className="p-5 rounded-xl bg-[#140205] border border-[#740E20]/40 space-y-2.5">
              <div className="flex items-center gap-3 text-[#D1A354]">
                <Apple className="w-4 h-4" />
                <h4 className="font-serif text-lg text-[#FFF5F5]">3. Görünmez Düşman: Etilen Gazı</h4>
              </div>
              <p className="text-xs font-sans text-[#DCB3B9] leading-relaxed">
                Buketlerinizi meyve sepetlerinin (özellikle elma ve muz) yanına koymayın! Olgunlaşan meyveler havaya <em>etilen gazı</em> salgılar. Bu gaz çiçeklerin vaktinden önce yaşlanıp taçyapraklarını dökmesine neden olur.
              </p>
            </div>

            {/* 4 */}
            <div className="p-5 rounded-xl bg-[#140205] border border-[#740E20]/40 space-y-2.5">
              <div className="flex items-center gap-3 text-[#D1A354]">
                <Sun className="w-4 h-4" />
                <h4 className="font-serif text-lg text-[#FFF5F5]">4. Direkt Güneş &amp; Klima Cereyanı</h4>
              </div>
              <p className="text-xs font-sans text-[#DCB3B9] leading-relaxed">
                Çiçekler aydınlık ortamları sever ancak yakıcı öğle güneşinden ve klimanın doğrudan üflediği hava akımından korunmalıdır. Serin ve havadar bir oda, taçyapraklarının nemini korumasını sağlar.
              </p>
            </div>
          </div>

          {/* Collapsible deep dive */}
          {expanded && (
            <div className="pt-6 border-t border-[#740E20]/30 space-y-4 font-sans text-xs text-[#F6E4E7]/90 leading-relaxed animate-in fade-in duration-300">
              <h4 className="font-serif text-xl text-[#FFF5F5]">
                Petal &amp; Co. Soğuk Zincir Standardı
              </h4>
              <p>
                Kütahya ikliminde kışın kuru soğuklar, yazın ise karasal sıcaklıklar hakimdir. Çiçeklerin bu ani termal şoklardan etkilenmemesi için araçlarımız sabit 14°C'lik özel iklimlendirme sistemine sahiptir. Buketiniz elinize ulaştığında hücresel şok yaşamaz ve vazonuzda yavaşça, nefes alarak günlerce açmaya devam eder.
              </p>
              <p>
                Her teslimatımızda kutu içerisinde yer alan mineral besin tozunu 1 litre ılık dinlenmiş suya karıştırarak çiçeğinizin vazo ömrünü en üst seviyeye çıkarabilirsiniz.
              </p>
            </div>
          )}

          
          <div className="text-center pt-2">
            <button
              onClick={() => setExpanded(!expanded)}
              className="inline-flex items-center gap-1.5 text-xs font-sans uppercase tracking-wider text-[#D1A354] hover:text-[#FFF5F5] transition-colors cursor-pointer"
            >
              <span>{expanded ? 'Daha Az Göster' : 'Kondisyonlama Felsefemizi Okumaya Devam Et'}</span>
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

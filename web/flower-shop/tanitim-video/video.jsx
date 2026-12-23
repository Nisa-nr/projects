import React from 'react';
import {AbsoluteFill, Composition, Easing, Img, Sequence, interpolate, registerRoot, useCurrentFrame} from 'remotion';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import guller from '../src/assets/images/bouquet_red_roses_unbranded_1792484924441.jpg';
import atolye from '../src/assets/images/kutahya_atelier_craft_1792484370143.jpg';
import kutu from '../src/assets/images/box_red_roses_unbranded_1792484923155.jpg';
import sakayik from '../src/assets/images/bouquet_pastel_peonies_1792484619385.jpg';
import fanus from '../src/assets/images/preserved_rose_cloche_1792484620139.jpg';
import soz from '../src/assets/images/engagement_luxury_gondola_1792484644686.jpg';
import vazo from '../src/assets/images/vase_french_hydrangea_1792484620217.jpg';

// Renkler: src/data/designTokens.ts
const GECE = '#140205', BORDO = '#4A0813', KREM = '#FFF5F5', PUDRA = '#F6E4E7', ALTIN = '#D1A354';
const SERIF = "'Cormorant Garamond', serif", SANS = "'Plus Jakarta Sans', sans-serif";
const yumusak = Easing.bezier(0.22, 1, 0.36, 1);
const gec = (f, bas, sure, a, b, easing = yumusak) =>
  interpolate(f, [bas, bas + sure], [a, b], {easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Foto = ({src, olcek = 1, konum = '50% 50%', style}) => (
  <Img src={src} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: konum, transform: `scale(${olcek})`, ...style}} />
);

// Satır, görünmez bir çizginin altından yükselir.
const Satir = ({bas, children, style}) => {
  const f = useCurrentFrame();
  return (
    <div style={{overflow: 'hidden', padding: '0 0.05em 40px', marginBottom: -40}}>
      <div style={{transform: `translateY(${gec(f, bas, 28, 150, 0)}%)`, ...style}}>{children}</div>
    </div>
  );
};

const Belir = ({bas, children, style}) => {
  const f = useCurrentFrame();
  return <div style={{opacity: gec(f, bas, 20, 0, 1), transform: `translateY(${gec(f, bas, 26, 24, 0)}px)`, ...style}}>{children}</div>;
};

const buyuk = {fontFamily: SERIF, fontWeight: 500, fontSize: 168, lineHeight: 0.98, letterSpacing: '-0.02em'};
const kucuk = {fontFamily: SANS, fontWeight: 500, fontSize: 42, lineHeight: 1.4};

const Acilis = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: GECE}}>
      <Foto src={guller} konum="52% 50%" olcek={gec(f, 0, 130, 1.5, 1.3, Easing.out(Easing.quad))} style={{transformOrigin: '50% 28%'}} />
      <AbsoluteFill style={{background: `linear-gradient(transparent 35%, ${GECE}e6 68%, ${GECE})`}} />
      <div style={{position: 'absolute', left: 84, right: 84, bottom: 420, color: KREM}}>
        <Satir bas={6} style={buyuk}>Duyguların</Satir>
        <Satir bas={16} style={{...buyuk, fontStyle: 'italic'}}>çiçek hali.</Satir>
        <Belir bas={36} style={{...kucuk, color: PUDRA, marginTop: 44}}>Petal &amp; Co. · Kütahya butik çiçekçi</Belir>
      </div>
    </AbsoluteFill>
  );
};

const Atolye = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{clipPath: `circle(${gec(f, 0, 34, 0, 125, Easing.inOut(Easing.cubic))}% at 50% 42%)`, background: GECE}}>
      <Foto src={atolye} konum="55% 50%" olcek={gec(f, 0, 170, 1.02, 1.12, Easing.linear)} />
      <AbsoluteFill style={{background: `linear-gradient(${GECE}f2, ${GECE}b8 26%, transparent 48%)`}} />
      <div style={{position: 'absolute', left: 84, right: 84, top: 270, color: KREM}}>
        <Satir bas={26} style={{...buyuk, fontSize: 138}}>Her buket</Satir>
        <Satir bas={34} style={{...buyuk, fontSize: 138, fontStyle: 'italic'}}>elde hazırlanır.</Satir>
      </div>
    </AbsoluteFill>
  );
};

const KOLEKSIYON = [
  {src: kutu, ad: 'Tutku & Aşk', alt: 'Kadife kutuda ithal güller', konum: '58% 50%'},
  {src: sakayik, ad: 'Zarafet & Pastel', alt: 'Şakayık ve şeftali gülleri', konum: '50% 50%'},
  {src: fanus, ad: 'Sonsuza Kadar', alt: 'Cam fanusta solmayan gül', konum: '50% 50%'},
  {src: soz, ad: '“Evet!” Desin', alt: 'Söz, isteme ve evlilik teklifi', konum: '55% 50%'},
];
const ADIM = 72, KART = 860, ARA = 40;

const Koleksiyonlar = () => {
  const f = useCurrentFrame();
  const p = [1, 2, 3].reduce((t, i) => t + gec(f, i * ADIM - 6, 26, 0, 1, Easing.inOut(Easing.cubic)), 0);
  return (
    <AbsoluteFill style={{background: BORDO, transform: `translateY(${gec(f, 0, 30, 100, 0, Easing.inOut(Easing.cubic))}%)`, color: KREM}}>
      {KOLEKSIYON.map((k, i) => (
        <div key={k.ad} style={{position: 'absolute', top: 260, left: 110 + (i - p) * (KART + ARA), width: KART, height: 980, borderRadius: 28, overflow: 'hidden'}}>
          <Foto src={k.src} konum={k.konum} olcek={1.12} style={{translate: `${(i - p) * -48}px 0`}} />
        </div>
      ))}
      {KOLEKSIYON.map((k, i) => {
        const uzak = i - p;
        return (
          <div key={k.ad} style={{position: 'absolute', top: 1300, left: 110, right: 60, opacity: Math.max(0, 1 - Math.abs(uzak) * 2.4), transform: `translateX(${uzak * 160}px)`}}>
            <div style={{...buyuk, fontSize: 124, whiteSpace: 'nowrap'}}>{k.ad}</div>
            <div style={{...kucuk, color: PUDRA, marginTop: 22}}>{k.alt}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Teslimat = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: PUDRA, color: BORDO, opacity: gec(f, 0, 14, 0, 1, Easing.linear)}}>
      <div style={{position: 'absolute', left: 84, right: 84, top: 270}}>
        <Satir bas={12} style={{...buyuk, fontSize: 190}}>Aynı gün</Satir>
        <Satir bas={22} style={{...buyuk, fontSize: 190, fontStyle: 'italic'}}>kapıda.</Satir>
        <Belir bas={38} style={{...kucuk, marginTop: 40}}>Kütahya içi aynı gün teslim</Belir>
      </div>
      <div style={{position: 'absolute', left: 240, right: 0, bottom: 0, height: 1010, borderTopLeftRadius: 420, overflow: 'hidden', transform: `translateY(${gec(f, 4, 40, 100, 0)}%)`}}>
        <Foto src={vazo} konum="50% 50%" olcek={gec(f, 0, 160, 1.12, 1.02, Easing.linear)} />
      </div>
    </AbsoluteFill>
  );
};

const Kapanis = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: GECE, color: KREM, textAlign: 'center', transform: `translateY(${gec(f, 0, 30, 100, 0, Easing.inOut(Easing.cubic))}%)`}}>
      <div style={{position: 'absolute', inset: '0 0 auto', height: 1000, overflow: 'hidden'}}>
        <Foto src={guller} konum="52% 50%" olcek={gec(f, 0, 220, 1.1, 1, Easing.out(Easing.quad))} />
        <AbsoluteFill style={{background: `linear-gradient(${GECE}66, transparent 25%, transparent 62%, ${GECE})`}} />
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 980}}>
        <Satir bas={22} style={{...buyuk, fontSize: 184}}>Petal &amp; Co.</Satir>
        <Belir bas={38} style={{marginTop: 56}}>
          <span style={{display: 'inline-block', padding: '30px 64px', borderRadius: 99, background: '#9E152C', fontFamily: SANS, fontWeight: 600, fontSize: 46}}>WhatsApp’tan sipariş ver</span>
        </Belir>
        <Belir bas={48} style={{fontFamily: SANS, fontWeight: 600, fontSize: 68, color: ALTIN, marginTop: 40, fontVariantNumeric: 'tabular-nums'}}>0544 000 43 43</Belir>
        <Belir bas={56} style={{...kucuk, fontSize: 36, color: PUDRA, marginTop: 20}}>Fatih Sultan Mehmet Bulv. No:14/A, Kütahya</Belir>
      </div>
    </AbsoluteFill>
  );
};

const Tanitim = () => (
  <AbsoluteFill style={{background: GECE}}>
    <Sequence durationInFrames={150}><Acilis /></Sequence>
    <Sequence from={114} durationInFrames={180}><Atolye /></Sequence>
    <Sequence from={258} durationInFrames={310}><Koleksiyonlar /></Sequence>
    <Sequence from={552} durationInFrames={160}><Teslimat /></Sequence>
    <Sequence from={690}><Kapanis /></Sequence>
  </AbsoluteFill>
);

registerRoot(() => <Composition id="Tanitim" component={Tanitim} width={1080} height={1920} fps={30} durationInFrames={900} />);

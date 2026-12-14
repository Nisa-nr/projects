export interface MenuItem {
  id: string;
  category: 'tutku' | 'zarafet' | 'sonsuza-kadar' | 'evet-desin';
  categoryTitle: string;
  name: string;
  subtitle: string;
  priceDisplay: string;
  minPrice: number;
  maxPrice: number;
  content: string;
  variants: { label: string; price: number }[];
  image: string;
  badge?: string;
  recommendedFor?: string;
}

export interface ProcessStep {
  stepNumber: string;
  title: string;
  subtitle: string;
  description: string;
  detail: string;
  iconName: string;
}

export const MENU_COLLECTIONS = [
  { id: 'tutku', title: '1. Tutku & Aşk Koleksiyonu', subtitle: 'Gül Ağırlıklı Derin Romantizm' },
  { id: 'zarafet', title: '2. Zarafet & Pastel Tasarımlar', subtitle: 'Soft & Duygusal Estetik' },
  { id: 'sonsuza-kadar', title: '3. "Sonsuza Kadar" Serisi', subtitle: 'Kalıcı Romantizm & Solmayan Güller' },
  { id: 'evet-desin', title: '4. "Evet!" Desin Koleksiyonu', subtitle: 'Evlilik Teklifi & Söz / İsteme Merasimleri' },
] as const;

export const MENU_PRODUCTS: MenuItem[] = [
  // 1. Tutku & Aşk Koleksiyonu
  {
    id: 'sonsuz-ask-kutusu',
    category: 'tutku',
    categoryTitle: 'Tutku & Aşk Koleksiyonu',
    name: '"Sonsuz Aşk" Kutusu',
    subtitle: 'Silindir veya Kalp Kadife Kutuda İthal Güller',
    priceDisplay: '1.500 TL - 3.000 TL',
    minPrice: 1500,
    maxPrice: 3000,
    content: 'Özel tasarım kadife veya sert silindir kutu içerisinde sık döşenmiş kırmızı ve pudra ithal güller. İsteğe göre ortasında Ferrero Rocher veya el yapımı Belçika çikolatası ile taçlandırılır.',
    variants: [
      { label: 'Küçük Boy Silindir Kutu (15 İthal Gül)', price: 1500 },
      { label: 'Orta Boy Kalp Kadife Kutu (25 İthal Gül + Çikolata)', price: 2200 },
      { label: 'Büyük Boy Lüks Silindir Kutu (41 İthal Gül + Çikolata)', price: 3000 },
    ],
    image: '/src/assets/images/box_red_roses_unbranded_1792484923155.jpg',
    badge: 'Çok Satan',
    recommendedFor: 'Yıldönümleri & Doğum Günleri',
  },
  {
    id: 'romantik-klasigimiz',
    category: 'tutku',
    categoryTitle: 'Tutku & Aşk Koleksiyonu',
    name: '"Romantik Klasiğimiz"',
    subtitle: '11, 21 veya 41 Kırmızı İthal Gül Buketi',
    priceDisplay: '1.200 TL - 3.500 TL',
    minPrice: 1200,
    maxPrice: 3500,
    content: 'Ekvador menşeili iri başlı kadife kırmızı güller, taze gümüşi okaliptüs dalları ve İtalyan mat ambalaj kağıdı wrapping. Usta ellerden dökülen ipek saten kurdele.',
    variants: [
      { label: '11 Kırmızı Gül Buketi (Zarif Klasik)', price: 1200 },
      { label: '21 Kırmızı Gül Buketi (Tutkulu Aşk)', price: 2100 },
      { label: '41 Kırmızı Gül Buketi (Büyük Jest)', price: 3500 },
    ],
    image: '/src/assets/images/bouquet_red_roses_unbranded_1792484924441.jpg',
    badge: 'İmza Tasarım',
    recommendedFor: 'Sevgililer Günü & Sürpriz Karşılamalar',
  },
  {
    id: 'dev-ask-gosterisi',
    category: 'tutku',
    categoryTitle: 'Tutku & Aşk Koleksiyonu',
    name: '"Dev Aşk Gösterisi"',
    subtitle: '101 Kırmızı İthal Gül Devasa Kucak Demeti',
    priceDisplay: '6.000 TL - 12.000+ TL',
    minPrice: 6000,
    maxPrice: 12000,
    content: 'Tamamen aşka odaklı devasa boyutta, kucaklanması zor 101 adet seçkin kırmızı gül buketi. Kütahya içi özel iklimlendirmeli VIP kuryemizle doğrudan teslim edilir.',
    variants: [
      { label: '101 Kırmızı İthal Gül Buketi (Standart Sap)', price: 6000 },
      { label: '101 Ekstra Uzun Sap Ekvador Gülü (Özel Ambalaj)', price: 8500 },
      { label: '150 Kırmızı Gül VIP Masterpiece (+ Şampanya Hediyeli)', price: 12000 },
    ],
    image: '/src/assets/images/bouquet_red_roses_unbranded_1792484924441.jpg',
    badge: 'VIP Masterpiece',
    recommendedFor: 'Büyük Evlilik Teklifi & Unutulmaz Jestler',
  },

  // 2. Zarafet & Pastel Tasarımlar
  {
    id: 'masal-gibi-pastel',
    category: 'zarafet',
    categoryTitle: 'Zarafet & Pastel Tasarımlar',
    name: '"Masal Gibi" Pastel Kucak Buketi',
    subtitle: 'Şakayık, Pudra Lisyantus & Şeftali Gülleri',
    priceDisplay: '1.800 TL - 3.200 TL',
    minPrice: 1800,
    maxPrice: 3200,
    content: 'İthal taze şakayıklar, pudra tonlarında lisyantus, şeftali tonu bahçe gülleri ve doğal pamuk otu kombinasyonu. Masalsı, yumuşak ve derin romantik bir hava verir.',
    variants: [
      { label: 'Midi Kucak Buketi (Şakayık & Lisyantus)', price: 1800 },
      { label: 'Maksi Kucak Buketi (Bol Şakayık & Pamuk Otu)', price: 2600 },
      { label: 'Deluxe Editoryal Aranjman (+ Keten Çanta Hediyeli)', price: 3200 },
    ],
    image: '/src/assets/images/bouquet_pastel_peonies_1792484619385.jpg',
    badge: 'Mevsimsel Favori',
    recommendedFor: 'Doğum Günleri & Zarif Teşekkürler',
  },
  {
    id: 'fransiz-tarzi-vazo',
    category: 'zarafet',
    categoryTitle: 'Zarafet & Pastel Tasarımlar',
    name: '"Fransız Tarzı" Vazo Aranjmanı',
    subtitle: 'Lale, Hortensya (Ortanca), Okaliptüs & Frezya',
    priceDisplay: '2.000 TL - 4.000 TL',
    minPrice: 2000,
    maxPrice: 4000,
    content: 'Şeffaf veya seramik el yapımı tasarım vazoda; lale, hortensya (ortanca), taze okaliptüs ve frezya harmanı. Evin ve salonun en güzel köşesine konmalık heykelsi duruş.',
    variants: [
      { label: 'Şeffaf Yivli Cam Vazo Aranjmanı', price: 2000 },
      { label: 'Mat Fildişi Seramik Vazo Aranjmanı', price: 2900 },
      { label: 'Büyük Boy Lüks Salon Aranjmanı', price: 4000 },
    ],
    image: '/src/assets/images/vase_french_hydrangea_1792484620217.jpg',
    badge: 'Dekoratif Zarafet',
    recommendedFor: 'Ev Hediyesi & Yeni İş Tebriki',
  },
  {
    id: 'tatli-surpriz-kutu',
    category: 'zarafet',
    categoryTitle: 'Zarafet & Pastel Tasarımlar',
    name: '"Tatlı Sürpriz"',
    subtitle: 'Kutuda Çiçek & Fransız Makaron / Butik Çikolata',
    priceDisplay: '1.800 TL - 3.500 TL',
    minPrice: 1800,
    maxPrice: 3500,
    content: 'Çift bölmeli çekmeceli özel ahşap veya lüks karton kutu. Bir yanında pastel taze çiçekler, diğer bölmesinde renkli taze Fransız makaronları veya butik artisan çikolatalar.',
    variants: [
      { label: 'Tek Çekmeceli (Çiçek + 8 Adet Fransız Makaron)', price: 1800 },
      { label: 'Çift Bölmeli Ahşap Kutu (Çiçek + 16 Makaron & Trüf)', price: 2600 },
      { label: 'Deluxe Çift Bölmeli (Çiçek + Makaron + Mini İçecek)', price: 3500 },
    ],
    image: '/src/assets/images/box_macaron_unbranded_1792484925831.jpg',
    badge: 'Kombin Hediye',
    recommendedFor: 'Özür & Kutlama Sürprizleri',
  },

  // 3. "Sonsuza Kadar" Serisi
  {
    id: 'beauty-and-the-beast',
    category: 'sonsuza-kadar',
    categoryTitle: '"Sonsuza Kadar" Serisi',
    name: '"Beauty & The Beast" Solmayan Gül',
    subtitle: 'Cam Fanusta Dökülmüş Yaprak Detaylı Tekli Gül',
    priceDisplay: '1.200 TL - 2.200 TL',
    minPrice: 1200,
    maxPrice: 2200,
    content: 'Masalsı cam fanus içerisinde dökülmüş yaprak detaylarıyla birlikte işlem görmüş, 2-3 yıl canlılığını ve rengini koruyan özel tekli kırmızı şoklanmış gül. Peri masalı büyüsü.',
    variants: [
      { label: 'Klasik Ahşap Tabanlı Cam Fanus (Tekli Gül)', price: 1200 },
      { label: 'Led Işıklı Cam Fanus (Gece Lambası Etkisi)', price: 1700 },
      { label: 'Kraliyet Altın Yaldızlı Büyük Fanus', price: 2200 },
    ],
    image: '/src/assets/images/preserved_rose_cloche_1792484620139.jpg',
    badge: 'Kalıcı Romantizm',
    recommendedFor: 'Masalsı Hediye & Yıllarca Hatıra',
  },
  {
    id: 'kutuda-solmayan-gul',
    category: 'sonsuza-kadar',
    categoryTitle: '"Sonsuza Kadar" Serisi',
    name: 'Kutuda Solmayan Gül Tasarımları',
    subtitle: 'Şık Başucu Kutusunda 9\'lu veya 16\'lı Şoklanmış Güller',
    priceDisplay: '2.200 TL - 4.500 TL',
    minPrice: 2200,
    maxPrice: 4500,
    content: 'Şık başucu kutusunda solmayan 9\'lu veya 16\'lı özel şoklanmış ithal güller. Suya ve güneşe ihtiyaç duymadan yıllarca ilk günkü tazelik dokusunu korur.',
    variants: [
      { label: '9\'lu Kare Kadife Kutu (Kırmızı veya Pudra Gül)', price: 2200 },
      { label: '16\'lı Kare Lüks Kutu (Tek Renk ya da Degrade)', price: 3400 },
      { label: '25\'li VIP Lüks Mat Kutu', price: 4500 },
    ],
    image: '/src/assets/images/box_red_roses_unbranded_1792484923155.jpg',
    badge: '2-3 Yıl Canlı',
    recommendedFor: 'Yatak Odası & Çalışma Masası Hatırası',
  },

  // 4. "Evet!" Desin Koleksiyonu
  {
    id: 'ozel-soz-isteme-cicegi',
    category: 'evet-desin',
    categoryTitle: '"Evet!" Desin Koleksiyonu',
    name: 'Özel Söz & İsteme Çiçeği (VIP Aranjman)',
    subtitle: 'Lüks Vazo veya Aynalı/Gümüş Ayaklı Kapta Orkide & Gül',
    priceDisplay: '3.500 TL - 8.500 TL',
    minPrice: 3500,
    maxPrice: 8500,
    content: 'Büyük boy luxury vazoda veya özel yapım aynalı/gümüş ayaklı gondol kapta; asil beyaz orkideler, ithal iri güller ve beyaz hortensyaların (ortancaların) kusursuz birleşimi. Aileler arası ilk izlenim için zirve.',
    variants: [
      { label: 'Silver Gondol Aranjman (Orkide & Gül Karışımı)', price: 3500 },
      { label: 'Aynalı Ayaklı VIP Tasarım (Bol İthal Gül & Çift Dal Orkide)', price: 5800 },
      { label: 'Kraliyet Taşıma Sandığı VIP Aranjman (Dev Boyut)', price: 8500 },
    ],
    image: '/src/assets/images/engagement_luxury_gondola_1792484644686.jpg',
    badge: 'Kütahya İsteme Favorisi',
    recommendedFor: 'Kız İsteme & Söz & Nişan Törenleri',
  },
  {
    id: 'yuzuk-kutulu-aranjman',
    category: 'evet-desin',
    categoryTitle: '"Evet!" Desin Koleksiyonu',
    name: 'Yüzük Kutulu Özel Çiçek Aranjmanı',
    subtitle: 'Çiçeklerin Ortasında Gizlenmiş Kadife Yüzük Bölmesi',
    priceDisplay: '2.500 TL - 5.000 TL',
    minPrice: 2500,
    maxPrice: 5000,
    content: 'Çiçeklerin tam ortasına ustalıkla gizlenmiş veya açıkta şık duran kadife takı/yüzük kutusu bölmesi olan büyüleyici tasarım. Evlilik teklifi anında yüzüğün çiçeklerin arasından parlamasını sağlar.',
    variants: [
      { label: 'Gizli Bölmeli Kadife Kutu (Güller Arasında Yüzük Yuvası)', price: 2500 },
      { label: 'Cam Kristal Fanusta Işıklı Yüzük Tasarımı', price: 3600 },
      { label: 'Deluxe Evlilik Teklifi Paketi (Çiçek + Yüzük Kutusu + Mumlar)', price: 5000 },
    ],
    image: '/src/assets/images/engagement_luxury_gondola_1792484644686.jpg',
    badge: 'Evlilik Teklifi Özel',
    recommendedFor: '"Benimle Evlenir Misin?" Anı',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    stepNumber: '01',
    title: 'A+ İthal Çiçek Seçimi',
    subtitle: 'Mezat & Doğrudan Üretici Hasatı',
    description: 'Çiçeklerimiz Hollanda Aalsmeer çiçek borsasından ve Ege vadilerindeki butik üreticilerden sabahın ilk ışıklarında seçilir.',
    detail: 'Yalnızca yaprak dokusu kusursuz, gövdesi güçlü ve taçyaprakları diri birinci sınıf saplar atölyemize kabul edilir.',
    iconName: 'Compass',
  },
  {
    stepNumber: '02',
    title: 'Botanik Kondisyonlama',
    subtitle: '4°C Soğuk Zincir & Mineral Banyosu',
    description: 'Atölyemize ulaşan her çiçek 45 derecelik açıyla sapından budanarak taze su ve özel mineral besinle uyandırılır.',
    detail: 'Çiçeklerin hücre çeperlerini doyuran bu aşama, çiçeğin evinizde 2 kat daha uzun süre taze kalmasını sağlar.',
    iconName: 'Droplets',
  },
  {
    stepNumber: '03',
    title: 'Third-Wave Sanatsal Düzenleme',
    subtitle: 'Kalıpsız, Doğal & Heykelsi Form',
    description: 'Geleneksel sıkışık ve yapay formların aksine, her çiçeğin kendi doğal eğimini ve karakterini onurlandıran kompozisyonlar kurgulanır.',
    detail: 'Çiçek sanatçılarımız renklerin ve gölgelerin ahengini tıpkı bir yağlı boya tablosu gibi ilmek ilmek işler.',
    iconName: 'Palette',
  },
  {
    stepNumber: '04',
    title: 'Lüks Dokulu Ambalaj & Mühür',
    subtitle: 'İtalyan Mat Kağıt & Balmumu Mühür',
    description: 'Ambalaj çiçeğin bir parçasıdır. Nefes alan mat dokulu İtalyan kağıtları, pamuklu saten kurdeleler ve kişisel mühür kullanılır.',
    detail: 'Hediye kartınız el yazısıyla özel mürekkepli kalemle yazılır ve Petal & Co. balmumu mührüyle zarfa kapatılır.',
    iconName: 'Sparkles',
  },
  {
    stepNumber: '05',
    title: 'İklimlendirmeli Kurye ile Teslim',
    subtitle: 'Kütahya İçi Sarsıntısız Elden Teslimat',
    description: 'Özel floral taşıma haznelerine sahip araçlarımızla Kütahya merkez ve ilçelerine aynı gün taptaze ulaştırılır.',
    detail: 'Kuryemiz çiçeği sıradan bir kargo gibi değil, bir duygu elçisi gibi özenle alıcısına iki eliyle teslim eder.',
    iconName: 'Truck',
  },
];

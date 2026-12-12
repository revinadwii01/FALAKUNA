import { BadgeInfo, IslamicReference } from '../types/falakuna';

export const GUIDE_ASSETS = {
  rayyan: {
    name: 'Rayyan',
    role: 'Pemandu Eksplorasi Geometri',
    avatar: '/src/assets/images/guide_student_boy_1796998875381.jpg',
    fallbackInitial: 'R',
  },
  nadia: {
    name: 'Nadia',
    role: 'Pemandu Misi & Nilai Islam',
    avatar: '/src/assets/images/guide_student_girl_1796998874978.jpg',
    fallbackInitial: 'N',
  },
} as const;

export const ISLAMIC_REFERENCES: Record<string, IslamicReference> = {
  falak: {
    id: 'falak',
    source: 'QS. Al-Anbiya (21): 33',
    arabic:
      'وَهُوَ الَّذِي خَلَقَ اللَّيْلَ وَالنَّهَارَ وَالشَّمْسَ وَالْقَمَرَ ۖ كُلٌّ فِي فَلَكٍ يَسْبَحُونَ',
    translation:
      'Dan Dialah yang telah menciptakan malam dan siang, matahari dan bulan. Masing-masing dari keduanya itu beredar di dalam garis edarnya (falak).',
    valueTitle: 'Syukur atas Keteraturan Ciptaan Allah',
    mathConnection:
      'Kata Falak berarti lintasan edar melengkung benda langit. Bentuk bola dan lintasan lengkung mengajarkan bahwa alam semesta dirancang dengan keteraturan geometris yang presisi.',
  },
  qadar: {
    id: 'qadar',
    source: 'QS. Al-Qamar (54): 49',
    arabic: 'إِنَّا كُلَّ شَيْءٍ خَلَقْنَاهُ بِقَدَرٍ',
    translation:
      'Sesungguhnya Kami menciptakan segala sesuatu menurut ukuran (ketetapan yang teliti).',
    valueTitle: 'Ketelitian dalam Mengukur & Berhitung',
    mathConnection:
      'Setiap jari-jari, tinggi, dan perbandingan keliling terhadap diameter (π) memiliki ukuran yang pasti. Ketelitian saat menghitung luas dan volume adalah bentuk meneladani keteraturan tersebut.',
  },
  balance: {
    id: 'balance',
    source: 'QS. Al-Mulk (67): 3',
    arabic:
      'الَّذِي خَلَقَ سَبْعَ سَمَاوَاتٍ طِبَاقًا ۖ مَّا تَرَىٰ فِي خَلْقِ الرَّحْمَٰنِ مِن تَفَاوُتٍ',
    translation:
      'Yang telah menciptakan tujuh langit berlapis-lapis. Kamu sekali-kali tidak melihat pada ciptaan Tuhan Yang Maha Pemurah sesuatu yang tidak seimbang.',
    valueTitle: 'Keselarasan & Simetri Bangun Ruang',
    mathConnection:
      'Kubah masjid berbentuk setengah bola dan menara silinder mencerminkan simetri dan keseimbangan struktur tanpa cacat.',
  },
  masjid: {
    id: 'masjid',
    source: 'QS. At-Taubah (9): 18',
    arabic:
      'إِنَّمَا يَعْمُرُ مَسَاجِدَ اللَّهِ مَنْ آمَنَ بِاللَّهِ وَالْيَوْمِ الْآخِرِ',
    translation:
      'Sesungguhnya yang memakmurkan masjid Allah hanyalah orang-orang yang beriman kepada Allah dan hari akhir...',
    valueTitle: 'Menjaga Kebersihan & Kemakmuran Masjid',
    mathConnection:
      'Menghitung luas permukaan kubah untuk pengecatan ulang atau mengukur volume beduk untuk perawatan kayu adalah ikhtiar nyata menjaga dan memakmurkan rumah ibadah.',
  },
  knowledge: {
    id: 'knowledge',
    source: 'HR. Muslim No. 2699',
    arabic:
      'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ',
    translation:
      'Barang siapa menempuh suatu jalan untuk mencari ilmu, maka Allah akan mudahkan baginya jalan menuju surga.',
    valueTitle: 'Semangat Menuntut Ilmu dengan Tekun',
    mathConnection:
      'Setiap langkah pengamatan di Laboratorium Geometri dan penyelesaian misi melatih akal agar semakin dekat pada pemahaman ilmu yang bermanfaat.',
  },
  teamwork: {
    id: 'teamwork',
    source: 'QS. Al-Ma’idah (5): 2',
    arabic: 'وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ',
    translation:
      'Dan tolong-menolonglah kamu dalam (mengerjakan) kebajikan dan takwa...',
    valueTitle: 'Kerja Sama & Saling Menghargai',
    mathConnection:
      'Dalam proyek kelompok Ekspedisi Geometri Masjid, pembagian peran yang adil membantu tim mengamati bentuk, memeriksa rumus, dan menyimpulkan perhitungan secara akurat.',
  },
  amanah: {
    id: 'amanah',
    source: 'QS. An-Nisa (4): 58',
    arabic: 'إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا',
    translation:
      'Sesungguhnya Allah menyuruh kamu menyampaikan amanat kepada yang berhak menerimanya...',
    valueTitle: 'Amanah & Tanggung Jawab dalam Tugas',
    mathConnection:
      'Menuliskan data ukuran secara jujur, tidak menyalin jawaban tanpa memahami langkahnya, dan menunaikan bagian tugas kelompok merupakan wujud amanah pelajar muslim.',
  },
};

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  solidShape: string;
  image: string;
  summary: string;
  mathDetail: string;
  formula: string;
  islamicInsight: string;
}

export const ISLAMIC_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'kubah-masjid',
    title: 'Kubah Masjid Berusuk Zamrud',
    category: 'Arsitektur Utama',
    solidShape: 'Setengah Bola (Hemisphere)',
    image: '/assets/aistudio/kubah_2e7e0980.jpeg',
    summary:
      'Kubah melindungi ruang salat utama sekaligus memantulkan akustik suara azan dan bacaan imam secara merata ke seluruh ruangan.',
    mathDetail:
      'Permukaan luar kubah merupakan setengah bola berongga dengan luas L = 2πr². Rusuk-rusuk emas membagi lengkung kubah secara simetris.',
    formula: 'L_kubah = 2πr²  |  V = ⅔πr³',
    islamicInsight:
      'Mengingatkan pada QS. Al-Mulk (67): 3 tentang keseimbangan tanpa cacat pada ciptaan Allah.',
  },
  {
    id: 'beduk-masjid',
    title: 'Beduk Kayu Ukir Nusantara',
    category: 'Tradisi Masjid',
    solidShape: 'Tabung (Silinder)',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_16.37.20_b4fd4482.jpeg',
    summary:
      'Beduk kayu berukir di serambi masjid berfungsi sebagai penanda masuknya waktu salat dalam tradisi Islam Nusantara.',
    mathDetail:
      'Badan kayu beduk membentuk selimut tabung seluas 2πrt, sedangkan dua kulit penutup di ujungnya membentuk alas dan tutup lingkaran kongruen πr².',
    formula: 'L = 2πr(r + t)  |  V = πr²t',
    islamicInsight:
      'Merawat fasilitas masjid dengan menghitung kebutuhan pelapis kulit dan pernis merupakan wujud memakmurkan masjid (QS. At-Taubah: 18).',
  },
  {
    id: 'menara-kerucut',
    title: 'Menara Masjid & Puncak Kerucut',
    category: 'Arsitektur & Budaya',
    solidShape: 'Gabungan Prisma/Tabung & Kerucut',
    image: '/assets/aistudio/menara_446ee2ee.jpeg',
    summary:
      'Menara masjid menjulang tinggi sebagai penanda arah kiblat dan tempat mengumandangkan azan dengan mahkota atap berbentuk kerucut.',
    mathDetail:
      'Atap menara berbentuk kerucut dengan garis pelukis s = √(r² + t²). Bidang dasar kerucut berimpit dengan puncak badan menara.',
    formula: 'L_selimut = πrs  |  V = ⅓πr²t',
    islamicInsight:
      'Puncak kerucut yang mengarah ke satu titik melambangkan seluruh ilmu dan ikhtiar manusia bermuara kepada Allah Yang Maha Esa.',
  },
  {
    id: 'ornamen-girih',
    title: 'Ornamen Geometri Bintang (Girih)',
    category: 'Seni Ukir & Ubin',
    solidShape: 'Simetri & Proporsi Lingkaran',
    image: '/src/assets/images/gallery_islamic_ornament_1796998873471.jpg',
    summary:
      'Lengkungan gerbang masjid dan pola bintang delapan/sepuluh sudut dibangun dari pembagian sudut lingkaran dan rasio jari-jari yang teliti.',
    mathDetail:
      'Lingkaran pembagi 360° membentuk busur lengkung mihrab dan kisi-kisi silinder serta kubah berusuk.',
    formula: 'Keliling = 2πr  |  Luas = πr²',
    islamicInsight:
      'Segala sesuatu diciptakan dengan ukuran yang teliti (QS. Al-Qamar: 49).',
  },
];

export const BADGES: BadgeInfo[] = [
  {
    id: 'penjelajah_masjid',
    title: 'Penjelajah Halaman Masjid',
    description: 'Mengunjungi dan mengeksplorasi objek 3D di Halaman Masjid.',
    islamicVirtue: 'Cinta Masjid & Rasa Ingin Tahu',
  },
  {
    id: 'misi_beduk',
    title: 'Ahli Beduk Nusantara',
    description: 'Menyelesaikan Misi 1: Rahasia Beduk Masjid (Tabung).',
    islamicVirtue: 'Ketelitian Mengamati',
  },
  {
    id: 'misi_kubah',
    title: 'Arsitek Kubah Falak',
    description: 'Menyelesaikan Misi 2: Misteri Kubah (Setengah Bola & Bola).',
    islamicVirtue: 'Keselarasan & Akurasi',
  },
  {
    id: 'misi_penjaga',
    title: 'Penjaga Ilmu Falakuna',
    description: 'Menyelesaikan Misi 3: Tudung Saji & Puncak Menara (Kerucut).',
    islamicVirtue: 'Ketekunan Menuntut Ilmu',
  },
  {
    id: 'misi_bangunan',
    title: 'Perancang Menara Ilmu',
    description: 'Menyelesaikan Misi 4: Merancang Menara & Kubah (Gabungan).',
    islamicVirtue: 'Kreativitas & Tanggung Jawab',
  },
  {
    id: 'peneliti_lab',
    title: 'Peneliti Laboratorium Geometri',
    description: 'Bereksperimen langsung di Laboratorium Geometri 3D.',
    islamicVirtue: 'Eksplorasi Ilmiah',
  },
  {
    id: 'sahabat_musyawarah',
    title: 'Pelaksana Musyawarah Amanah',
    description: 'Menyimpan hasil diskusi Ekspedisi Geometri Masjid di Ruang Musyawarah.',
    islamicVirtue: 'Kerja Sama & Amanah',
  },
  {
    id: 'juara_permainan',
    title: 'Cendekia Gerbang Pengetahuan',
    description: 'Meraih skor di permainan matematika Gerbang Pengetahuan.',
    islamicVirtue: 'Sportivitas & Kecerdasan',
  },
];

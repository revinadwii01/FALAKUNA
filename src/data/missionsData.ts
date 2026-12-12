import { MissionData } from '../types/falakuna';
import { ISLAMIC_REFERENCES } from './islamicContent';

export const MISSIONS_DATA: MissionData[] = [
  {
    id: 'misi-1',
    meeting: 1,
    number: 'Misi 1',
    title: 'Rahasia Beduk Masjid',
    locationName: 'Serambi Halaman Masjid',
    shape: 'tabung',
    guide: 'rayyan',
    story:
      'Menjelang waktu zuhur, pengurus masjid meminta bantuanmu untuk mengukur beduk kayu jati agar kulit pelapisnya dapat diganti dengan ukuran yang tepat.',
    islamicRef: ISLAMIC_REFERENCES.masjid,
    badgeId: 'misi_beduk',
    badgeTitle: 'Ahli Beduk Nusantara',
    points: 150,
    defaultParams: { r: 35, t: 100 },
    steps: [
      {
        id: 'm1-s1',
        prompt:
          'Amati Beduk 3D di sebelah kiri! Klik langsung bagian SELIMUT TABUNG (badan kayu lengkung) pada model 3D beduk.',
        type: 'inspect_3d',
        targetPartId: 'selimut',
        correctAnswer: 'selimut',
        hint: 'Bagian selimut adalah badan kayu lengkung di antara dua tutup kulit beduk.',
        explanationCorrect:
          'Tepat! Badan kayu melengkung di tengah adalah selimut tabung yang jika dibuka berbentuk persegi panjang berukuran 2πr × t.',
        explanationWrong:
          'Bagian yang kamu klik bukan selimut tabung. Coba putar objek dan klik badan kayu melengkung di bagian tengah beduk.',
      },
      {
        id: 'm1-s2',
        prompt:
          'Sekarang, klik salah satu bagian ALAS atau TUTUP kulit beduk yang berbentuk lingkaran pada model 3D!',
        type: 'inspect_3d',
        targetPartId: 'tutup',
        correctAnswer: 'tutup',
        hint: 'Arahkan kamera ke bagian ujung lingkaran kulit beduk berwarna krem kecokelatan.',
        explanationCorrect:
          'Benar! Tabung memiliki dua sisi lingkaran kongruen (alas dan tutup) yang masing-masing berluas πr².',
        explanationWrong:
          'Itu bagian lain dari beduk. Sentuh bagian permukaan kulit berbentuk lingkaran di ujung kanan atau kiri beduk.',
      },
      {
        id: 'm1-s3',
        prompt:
          'Jika beduk memiliki jari-jari r = 35 cm dan panjang (tinggi) t = 100 cm (π = 22/7), berapakah luas kulit untuk DUA tutup lingkaran beduk (dalam cm²)?',
        type: 'numeric_input',
        correctAnswer: '7700',
        unit: 'cm²',
        tolerance: 5,
        hint: 'Gunakan rumus 2 × π × r² = 2 × (22/7) × 35 × 35.',
        explanationCorrect:
          'Luar biasa! Luas satu tutup = (22/7) × 35 × 35 = 3.850 cm², sehingga dua tutup kulit membutuhkan 2 × 3.850 = 7.700 cm².',
        explanationWrong:
          'Coba periksa kembali: Luas 1 lingkaran = (22/7) × 35 × 35 = 3.850 cm². Karena beduk punya 2 sisi tutup kulit, kalikan dengan 2!',
      },
    ],
  },
  {
    id: 'misi-2',
    meeting: 2,
    number: 'Misi 2',
    title: 'Misteri Kubah Masjid',
    locationName: 'Taman Ilmu',
    shape: 'setengah_bola',
    guide: 'nadia',
    story:
      'Tim pemeliharaan masjid ingin melapisi bagian luar kubah utama dengan mozaik zamrud-emas. Nadia mengajakmu meneliti penampang kubah terlebih dahulu!',
    islamicRef: ISLAMIC_REFERENCES.balance,
    badgeId: 'misi_kubah',
    badgeTitle: 'Arsitek Kubah Falak',
    points: 175,
    defaultParams: { r: 7, t: 7 },
    steps: [
      {
        id: 'm2-s1',
        prompt:
          'Klik bagian KULIT LUAR KUBAH (setengah bola) pada model 3D untuk memeriksa permukaan yang akan dilapisi mozaik.',
        type: 'inspect_3d',
        targetPartId: 'kubah_luar',
        correctAnswer: 'kubah_luar',
        hint: 'Klik kubah setengah bola hijau-emas di bagian atas.',
        explanationCorrect:
          'Tepat! Permukaan lengkung kubah luar memiliki luas 2πr² (setengah dari luas bola utuh 4πr²).',
        explanationWrong:
          'Klik pada permukaan lengkung setengah bola berwarna hijau zamrud.',
      },
      {
        id: 'm2-s2',
        prompt:
          'Karena kubah masjid bagian dalamnya berongga terbuka ke ruang salat (bukan setengah bola padat), rumus luas permukaan yang tepat untuk mengecat/melapis mozaik luar kubah adalah...',
        type: 'choice',
        options: [
          { id: '2pir2', label: '2 × π × r² (Setengah bola berongga)' },
          { id: '3pir2', label: '3 × π × r² (Setengah bola padat)' },
          { id: '4pir2', label: '4 × π × r² (Bola penuh)' },
        ],
        correctAnswer: '2pir2',
        hint: 'Apakah bagian bawah kubah tertutup bidang datar pejal atau berongga terbuka?',
        explanationCorrect:
          'Benar! Kubah masjid berongga di bagian bawahnya, sehingga hanya permukaan lengkungnya seluas 2πr² yang dihitung.',
        explanationWrong:
          'Ingat: rumus 3πr² digunakan jika setengah bola bersifat PADAT (memiliki bidang datar penampang tertutup). Kubah masjid berongga sehingga hanya 2πr².',
      },
      {
        id: 'm2-s3',
        prompt:
          'Diketahui diameter kubah d = 14 m (π = 22/7). Hitunglah luas mozaik luar kubah (dalam m²)!',
        type: 'numeric_input',
        correctAnswer: '308',
        unit: 'm²',
        tolerance: 2,
        hint: 'Ubah diameter menjadi jari-jari dahulu: r = d ÷ 2 = 7 m. Lalu hitung 2 × (22/7) × 7².',
        explanationCorrect:
          'Sangat teliti! r = 7 m, sehingga L = 2 × (22/7) × 7 × 7 = 308 m².',
        explanationWrong:
          'Perhatikan bahwa yang diketahui adalah DIAMETER (d = 14 m), bukan jari-jari! Jadi r = 7 m terlebih dahulu, lalu L = 2 × (22/7) × 7² = 308 m².',
      },
    ],
  },
  {
    id: 'misi-4',
    meeting: 2,
    number: 'Misi 3',
    title: 'Tudung Saji & Puncak Menara',
    locationName: 'Gerbang Taman Ilmu',
    shape: 'kerucut',
    guide: 'nadia',
    story:
      'Hitung garis pelukis dan volume tudung saji berbentuk kerucut untuk acara santunan masjid.',
    islamicRef: ISLAMIC_REFERENCES.knowledge,
    badgeId: 'misi_penjaga',
    badgeTitle: 'Penjaga Ilmu Falakuna',
    points: 200,
    defaultParams: { r: 7, t: 24 },
    steps: [
      {
        id: 'm4-s1',
        prompt:
          'Klik bagian SELIMUT KERUCUT (sisi miring lengkung) pada model 3D kerucut!',
        type: 'inspect_3d',
        targetPartId: 'selimut',
        correctAnswer: 'selimut',
        hint: 'Klik sisi lengkung miring yang menghubungkan tepi alas dan puncak.',
        explanationCorrect:
          'Tepat! Garis pelukis s menghubungkan puncak dan tepi alas kerucut.',
        explanationWrong:
          'Klik pada selimut lengkung bagian samping kerucut.',
      },
      {
        id: 'm4-s2',
        prompt:
          'Kerucut memiliki r = 7 cm dan t = 24 cm. Berapakah panjang garis pelukis s (cm)?',
        type: 'numeric_input',
        correctAnswer: '25',
        unit: 'cm',
        tolerance: 0.5,
        hint: 'Gunakan Pythagoras: s = √(r² + t²) = √(7² + 24²).',
        explanationCorrect:
          'Benar! s = √(49 + 576) = √625 = 25 cm.',
        explanationWrong:
          'Gunakan Pythagoras: s = √(7² + 24²) = √625.',
      },
      {
        id: 'm4-s3',
        prompt:
          'Hitung volume kerucut tersebut (r = 7 cm, t = 24 cm, π = 22/7) dalam cm³!',
        type: 'numeric_input',
        correctAnswer: '1232',
        unit: 'cm³',
        tolerance: 3,
        hint: 'V = ⅓ × π × r² × t = ⅓ × (22/7) × 7 × 7 × 24.',
        explanationCorrect:
          'Sempurna! V = ⅓ × 154 × 24 = 1.232 cm³.',
        explanationWrong:
          'Jangan lupa faktor ⅓: V = ⅓ × (22/7) × 7 × 7 × 24.',
      },
    ],
  },
  {
    id: 'misi-3',
    meeting: 3,
    number: 'Misi 4',
    title: 'Merancang Menara & Kubah Masjid',
    locationName: 'Pelataran Menara',
    shape: 'gabungan',
    guide: 'rayyan',
    story:
      'Analisis bangun ruang gabungan menara tabung dan kubah setengah bola pada kompleks masjid.',
    islamicRef: ISLAMIC_REFERENCES.qadar,
    badgeId: 'misi_bangunan',
    badgeTitle: 'Perancang Menara Ilmu',
    points: 250,
    defaultParams: { r: 7, t: 10 },
    steps: [
      {
        id: 'm3-s1',
        prompt:
          'Klik bagian ATAP KERUCUT pada puncak menara samping model 3D!',
        type: 'inspect_3d',
        targetPartId: 'menara_kerucut',
        correctAnswer: 'menara_kerucut',
        hint: 'Klik ujung runcing berwarna emas di puncak menara silinder.',
        explanationCorrect:
          'Benar! Puncak menara berbentuk kerucut dengan selimut πrs.',
        explanationWrong:
          'Putar kamera sedikit ke atas lalu klik atap runcing kerucut di puncak menara.',
      },
      {
        id: 'm3-s2',
        prompt:
          'Menara tabung (r = 7 m, t = 10 m) digabung dengan kubah ½ bola (r = 7 m). Mengapa bidang pertemuan keduanya TIDAK dihitung pada luas cat luar?',
        type: 'choice',
        options: [
          {
            id: 'berimpit',
            label: 'Karena kedua bidang saling berimpit di dalam bangunan',
          },
          {
            id: 'kecil',
            label: 'Karena ukurannya terlalu kecil untuk diukur',
          },
          {
            id: 'nol',
            label: 'Karena luas lingkaran selalu bernilai nol',
          },
        ],
        correctAnswer: 'berimpit',
        hint: 'Pikirkan bagian yang terkena cat dari luar bangunan.',
        explanationCorrect:
          'Tepat! Bagian yang saling berimpit berada di dalam sehingga tidak dicat.',
        explanationWrong:
          'Bidang tempat dua bangun menempel berada di dalam bangunan, bukan permukaan luar.',
      },
      {
        id: 'm3-s3',
        prompt:
          'Hitung total luas permukaan luar menara (selimut tabung r = 7 m, t = 10 m + kubah ½ bola r = 7 m, π = 22/7) dalam m²!',
        type: 'numeric_input',
        correctAnswer: '748',
        unit: 'm²',
        tolerance: 3,
        hint: 'L_selimut (2πrt = 440) + L_kubah (2πr² = 308).',
        explanationCorrect:
          'Hebat! 440 + 308 = 748 m².',
        explanationWrong:
          'Jumlahkan L_selimut = 440 m² dan L_kubah = 308 m².',
      },
    ],
  },
];

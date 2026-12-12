import { ShapeType } from '../types/falakuna';

export interface ShapeMathSpec {
  id: ShapeType;
  title: string;
  objectName: string;
  subtitle: string;
  parts: { name: string; description: string }[];
  formulas: { label: string; expr: string }[];
  exampleTitle: string;
  exampleGiven: string;
  exampleSteps: string[];
  exampleAnswer: string;
  islamicValue: string;
}

export const SHAPE_SPECS: Record<ShapeType, ShapeMathSpec> = {
  tabung: {
    id: 'tabung',
    title: 'Tabung (Silinder)',
    objectName: 'Beduk Masjid Nusantara',
    subtitle: 'Dua bidang lingkaran kongruen sejajar yang dihubungkan bidang lengkung (selimut).',
    parts: [
      {
        name: 'Alas & Tutup',
        description: 'Dua sisi berbentuk lingkaran yang kongruen (sama bentuk & ukuran) berjari-jari r.',
      },
      {
        name: 'Selimut Tabung',
        description: 'Sisi lengkung yang apabila dibentangkan membentuk persegi panjang berukuran 2πr × t.',
      },
      {
        name: 'Jari-jari (r) & Diameter (d)',
        description: 'Jarak dari pusat lingkaran ke tepi (r = ½d).',
      },
      {
        name: 'Tinggi Tabung (t)',
        description: 'Jarak tegak lurus antara pusat alas dan pusat tutup.',
      },
    ],
    formulas: [
      { label: 'Luas Alas / Tutup', expr: 'L_alas = π · r²' },
      { label: 'Luas Selimut', expr: 'L_selimut = 2 · π · r · t' },
      { label: 'Luas Permukaan Penuh', expr: 'L = 2 · π · r · (r + t)' },
      { label: 'Volume Tabung', expr: 'V = π · r² · t' },
    ],
    exampleTitle: 'Menghitung Luas Permukaan & Volume Beduk Masjid',
    exampleGiven: 'Sebuah beduk masjid berbentuk tabung berjari-jari r = 35 cm dan panjang (tinggi) t = 100 cm. (π = 22/7)',
    exampleSteps: [
      'Luas selimut kayu = 2 × (22/7) × 35 × 100 = 220 × 100 = 22.000 cm²',
      'Luas 2 tutup kulit = 2 × (22/7) × 35² = 2 × 3.850 = 7.700 cm²',
      'Luas permukaan total = 22.000 + 7.700 = 29.700 cm²',
      'Volume beduk = (22/7) × 35² × 100 = 3.850 × 100 = 385.000 cm³',
    ],
    exampleAnswer: 'Luas permukaan = 29.700 cm² dan Volume = 385.000 cm³ (385 liter).',
    islamicValue:
      'Ketelitian dalam mengukur dan merawat beduk masjid mencerminkan tanggung jawab menjaga fasilitas rumah ibadah (QS. At-Taubah: 18).',
  },
  setengah_bola: {
    id: 'setengah_bola',
    title: 'Setengah Bola & Bola',
    objectName: 'Kubah Masjid',
    subtitle: 'Bangun ruang sisi lengkung sempurna tanpa rusuk maupun titik sudut.',
    parts: [
      {
        name: 'Kulit Lengkung Kubah',
        description: 'Permukaan lengkung bagian luar setengah bola dengan luas 2πr² (setengah dari luas bola 4πr²).',
      },
      {
        name: 'Bidang Penampang Lingkaran',
        description: 'Irisan datar di bagian tengah bola berluas πr². Jika benda padat (pejal), luas permukaannya menjadi 2πr² + πr² = 3πr².',
      },
      {
        name: 'Jari-jari (r) & Diameter (d)',
        description: 'Jarak dari titik pusat bola ke permukaan lengkung; diameter d = 2r.',
      },
    ],
    formulas: [
      { label: 'Luas Bola Penuh', expr: 'L_bola = 4 · π · r²' },
      { label: 'Luas Kubah (Berongga)', expr: 'L_kubah = 2 · π · r²' },
      { label: 'Luas Setengah Bola Padat', expr: 'L_padat = 3 · π · r²' },
      { label: 'Volume Setengah Bola', expr: 'V_½bola = ⅔ · π · r³' },
    ],
    exampleTitle: 'Menghitung Kebutuhan Ubin Luar Kubah Masjid',
    exampleGiven: 'Kubah utama masjid berbentuk setengah bola berongga berdiameter d = 14 m. (π = 22/7)',
    exampleSteps: [
      'Jari-jari kubah: r = d ÷ 2 = 14 ÷ 2 = 7 m',
      'Karena bagian dalam berongga dan terbuka, luas bagian luar yang dilapisi ubin = 2 × π × r²',
      'L_kubah = 2 × (22/7) × 7 × 7 = 2 × 154 = 308 m²',
      'Volume udara di dalam kubah = ⅔ × (22/7) × 7³ = ⅔ × 1.078 ≈ 718,67 m³',
    ],
    exampleAnswer: 'Luas luar kubah = 308 m² dan Volume udara = 718,67 m³.',
    islamicValue:
      'Kubah yang simetris tanpa celah mengingatkan pada keseimbangan alam semesta ciptaan Allah (QS. Al-Mulk: 3).',
  },
  kerucut: {
    id: 'kerucut',
    title: 'Kerucut',
    objectName: 'Atap Menara & Tudung Saji / Tumpeng',
    subtitle: 'Bangun ruang beralas lingkaran yang meruncing ke satu titik puncak.',
    parts: [
      {
        name: 'Bidang Alas',
        description: 'Satu sisi datar berbentuk lingkaran dengan jari-jari r.',
      },
      {
        name: 'Tinggi Kerucut (t)',
        description: 'Jarak tegak lurus dari pusat alas lingkaran menuju titik puncak.',
      },
      {
        name: 'Garis Pelukis (s)',
        description: 'Garis miring pada selimut dari puncak ke tepi alas: s = √(r² + t²).',
      },
      {
        name: 'Selimut Kerucut',
        description: 'Sisi lengkung yang apabila dibuka membentuk juring lingkaran berjari-jari s.',
      },
    ],
    formulas: [
      { label: 'Teorema Pythagoras', expr: 's = √(r² + t²)' },
      { label: 'Luas Selimut Kerucut', expr: 'L_selimut = π · r · s' },
      { label: 'Luas Permukaan Kerucut', expr: 'L = π · r · (r + s)' },
      { label: 'Volume Kerucut', expr: 'V = ⅓ · π · r² · t' },
    ],
    exampleTitle: 'Menghitung Anyaman Tudung Saji / Atap Menara Kerucut',
    exampleGiven: 'Sebuah atap puncak menara berbentuk kerucut tanpa alas memiliki jari-jari r = 7 cm dan tinggi t = 24 cm (skala model). (π = 22/7)',
    exampleSteps: [
      'Hitung garis pelukis: s = √(7² + 24²) = √(49 + 576) = √625 = 25 cm',
      'Luas selimut kerucut = (22/7) × 7 × 25 = 22 × 25 = 550 cm²',
      'Jika dihitung penuh dengan alas: L = 550 + (22/7 × 7²) = 550 + 154 = 704 cm²',
      'Volume model kerucut = ⅓ × (22/7) × 7² × 24 = 154 × 8 = 1.232 cm³',
    ],
    exampleAnswer: 'Garis pelukis s = 25 cm, Luas selimut = 550 cm², dan Volume = 1.232 cm³.',
    islamicValue:
      'Semua unsur ukuran terhubung rapi lewat aturan ukuran Allah (QS. Al-Qamar: 49).',
  },
  gabungan: {
    id: 'gabungan',
    title: 'Gabungan Bangun Ruang',
    objectName: 'Menara & Bangunan Masjid',
    subtitle: 'Kombinasi dua atau lebih bangun ruang sisi lengkung yang menyatu pada bidang berimpit.',
    parts: [
      {
        name: 'Badan Tabung',
        description: 'Silinder penopang badan menara atau leher masjid.',
      },
      {
        name: 'Atap Kerucut / Kubah Setengah Bola',
        description: 'Bagian mahkota atas dengan jari-jari r yang sama dengan tabung penopangnya.',
      },
      {
        name: 'Bidang Berimpit (Tersembunyi)',
        description: 'Bidang pertemuan antara dua bangun tidak ikut dihitung dalam luas permukaan luar!',
      },
    ],
    formulas: [
      { label: 'Volume Gabungan', expr: 'V_total = V₁ + V₂' },
      { label: 'Luas Tabung + ½ Bola (tanpa alas)', expr: 'L = 2πrt + 2πr²' },
      { label: 'Luas Tabung + ½ Bola (dengan alas)', expr: 'L = πr² + 2πrt + 2πr²' },
      { label: 'Luas Tabung + Kerucut (dengan alas)', expr: 'L = πr² + 2πrt + πrs' },
    ],
    exampleTitle: 'Menghitung Luas Cat Bagian Luar Menara Masjid',
    exampleGiven: 'Sebuah menara masjid terdiri dari badan tabung berjari-jari r = 7 m dan tinggi t = 10 m, serta kubah setengah bola berjari-jari r = 7 m di atasnya. (π = 22/7)',
    exampleSteps: [
      'Identifikasi bagian luar yang dicat: hanya selimut tabung + kulit luar kubah setengah bola.',
      'Bidang tutup tabung dan alas kubah berimpit di dalam bangunan, sehingga tidak dicat.',
      'Luas selimut tabung = 2 × (22/7) × 7 × 10 = 440 m²',
      'Luas kulit setengah bola = 2 × (22/7) × 7 × 7 = 308 m²',
      'Total luas permukaan luar = 440 + 308 = 748 m²',
    ],
    exampleAnswer: 'Total luas permukaan luar menara yang dicat adalah 748 m².',
    islamicValue:
      'Kemampuan memecah masalah kompleks menjadi bagian sederhana adalah bekal bekerja sama dalam musyawarah (QS. Al-Ma’idah: 2).',
  },
};

// ============================================================
// GAME A: TEKA-TEKI SILANG (CROSSWORD) DATA
// ============================================================
export interface CrosswordClue {
  number: number;
  direction: 'across' | 'down';
  row: number;
  col: number;
  answer: string;
  clue: string;
}

// Carefully verified intersecting 11x11 crossword grid!
// Let's trace every single intersection cell:
// Row 1: T A B U N G . . . . .  (1 Across: TABUNG at r1, c0..c5)
//   c0='T', c1='A', c2='B', c3='U', c4='N', c5='G'
// Col 2 Down from r1: B O L A -> r1c2='B', r2c2='O', r3c2='L', r4c2='A' (2 Down: BOLA)
// Row 3 Across from c2? Wait: r3c2='L'. How about SELIMUT?
//   S E L I M U T -> L is index 2! So if c0='S', c1='E', c2='L', c3='I', c4='M', c5='U', c6='T' -> r3c2='L' matches! (3 Across: SELIMUT at r3, c0..c6)
// Col 6 Down from r3: T I N G G I -> r3c6='T', r4c6='I', r5c6='N', r6c6='G', r7c6='G', r8c6='I' (4 Down: TINGGI)
// Row 5 Across: let's intersect r5c6='N': K E R U C U T? No N in KERUCUT. What about J A R I N G? J-A-R-I-N-G -> N is index 4: c2='J', c3='A', c4='R', c5='I', c6='N', c7='G'! Wait: check r4c2='A' (from BOLA), r5c2='J'? No overlap with r4c2='A'.
// What about P E N A M P A N G? No, too long. What about A L A S? No N. What about K U B A H? No N.
// Wait: r5c6='N'. Word with N: P U N C A K (N is index 2 -> c4='P', c5='U', c6='N', c7='C', c8='A', c9='K'!). Let's check col 4: r1c4='N', r2c4='.', r3c4='M', r4c4='.', r5c4='P' (adjacent vertical cells? In TTS, better not accidentally touch unless it's a valid word).
// Let's avoid adjacent parallel touching letters cleanly:
// Put 1 Across: TABUNG at r0, c1..c6 -> (0,1)=T (0,2)=A (0,3)=B (0,4)=U (0,5)=N (0,6)=G
// 2 Down: ALAS at r0..r3, c2 -> (0,2)=A (1,2)=L (2,2)=A (3,2)=S
// 3 Across: SELIMUT at r3, c2..c8 -> (3,2)=S (3,3)=E (3,4)=L (3,5)=I (3,6)=M (3,7)=U (3,8)=T
// 4 Down: TINGGI at r3..r8, c8 -> (3,8)=T (4,8)=I (5,8)=N (6,8)=G (7,8)=G (8,8)=I
// 5 Across: BOLA at r6, c5..c8? Wait (6,8)=G, not A. What ends in G or has G? JARING! J-A-R-I-N-G -> (6,3)=J (6,4)=A (6,5)=R (6,6)=I (6,7)=N (6,8)=G!
// Let's check 5 Across: JARING at r6, c3..c8. Does col 3..7 touch row 5 or row 7? Row 5 has only (5,8)=N. Row 7 has only (7,8)=G. Clean!
// Let's also cross JARING (6,3..8) with something at (6,4)=A or (6,5)=R:
// 6 Down: KERUCUT! R is index 2 -> if K=(4,5), E=(5,5), R=(6,5), U=(7,5), C=(8,5), U=(9,5), T=(10,5)?
// Wait at r3, c5 is 'I' (from SELIMUT), so (4,5)=K would touch (3,5)=I! Better put KERUCUT at c3 or c7?
// Look at (6,3)=J, (6,4)=A, (6,5)=R, (6,6)=I, (6,7)=N, (6,8)=G.
// What if 6 Down starts at r5 or r6? At (6,4)=A: KUBAH -> K(5,4)? No, (3,4)=L, so (4,4) is empty, wait (5,4) doesn't touch (3,4)! Wait if KUBAH is at (5,4)=K, (6,4)=U? No A is index 3 in KUBAH: K(3,4) no.
// What starts with A? APOTEK no. What has A at index 0? ALAS used.
// Look at (8,8)=I (bottom of TINGGI).
// 7 Across at r8: F A L A K? No I. J A R I? (8,5)=J, (8,6)=A, (8,7)=R, (8,8)=I! Wait JARI! Let's check col 5..7 above r8: r6 is JARING, r7 is empty at c5,c6,c7! So r8 c5..c8 = J A R I only touches (8,8)=I!
// Let's also check 8 Down from (0,6)=G (end of TABUNG): GARIS? G(0,6), A(1,6), R(2,6), I(3,6)? Wait (3,6)=M (from SELIMUT).
// What about 8 Down from (0,1)=T (start of TABUNG): T U T U P -> (0,1)=T, (1,1)=U, (2,1)=T, (3,1)=U, (4,1)=P! Wait (3,1)=U touches (3,2)=S? Only allow touching if it forms a valid word or leave a gap.
// Instead, put 1 Across TABUNG at r0, c0..c5: (0,0)=T, (0,1)=A, (0,2)=B, (0,3)=U, (0,4)=N, (0,5)=G.
// 2 Down BOLA at r0..r3, c2: (0,2)=B, (1,2)=O, (2,2)=L, (3,2)=A.
// 3 Across KERUCUT: has A? No. Has L? Wait (2,2)=L! PELUKIS! P(2,0) E(2,1) L(2,2) U(2,3) K(2,4) I(2,5) S(2,6)? Wait (0,2)=B, (1,2)=O, (2,2)=L. Row 2 touches row 1/3 only at c2? No, c0..c5 at row 0 has letters, row 1 is empty except c2, so row 2 c0..c6 is separated by row 1! Wait: at c2, (1,2)=O, (2,2)=L, (3,2)=A. At c0..c6 in row 2: P(2,0) E(2,1) L(2,2) U(2,3) K(2,4) I(2,5) S(2,6). That's awesome!
// Now check (0,0)=T: wait if (2,0)=P, let's not put vertical at c0.
// What about from (2,6)=S (end of PELUKIS): SELIMUT! S(2,6), E(3,6), L(4,6), I(5,6), M(6,6), U(7,6), T(8,6)!
// Let's check row 3: only (3,2)=A from BOLA. No conflict with (3,6)=E!
// Now from (6,6)=M (in SELIMUT): KUBAH? No M. DIAMETER! D(6,3) I(6,4) A(6,5) M(6,6) E(6,7) T(6,8) E(6,9) R(6,10)!
// Check row 5 and row 7 at c3..c10: only c6 has letters (5,6)=I and (7,6)=U! Completely clean!
// Now from (6,3)=D (start of DIAMETER): wait or (6,5)=A -> ALAS? A(6,5) L(7,5) A(8,5) S(9,5)? No, adjacent to c6 (7,6)=U, (8,6)=T. Better use c8=(6,8)=T!
// From (6,8)=T: T I N G G I -> (6,8)=T, (7,8)=I, (8,8)=N, (9,8)=G, (10,8)=G, (11,8)=I! (Make grid 12 rows x 11 cols, or put TINGGI upward? T(6,8), I(5,8)? Better keep everything left-to-right and top-to-bottom!).
// Or start TINGGI at (4,8)? No, (6,8)=T so T(6,8), I(7,8), N(8,8), G(9,8), G(10,8), I(11,8) -> 12 rows! Wait or make (8,6)=T across: T U T U P? (8,6)=T, (8,7)=U? Wait (7,8) is I, so c7 at row 8 would touch c8.
// What if instead of TINGGI at c8, we put K U B A H at c4! Look at (6,4)=I? No. Look at (6,10)=R (end of DIAMETER): R U S U K? R(6,10), U(7,10), S(8,10), U(9,10), K(10,10)! (Wait: kerucut/tabung/bola punya rusuk lengkung atau tidak? Bola 0 rusuk, tabung 2 rusuk lengkung!).
// Better: KERUCUT! Look at (2,4)=K (from PELUKIS)!
// Wait (0,4)=N (from TABUNG), (1,4)=empty, (2,4)=K. If KERUCUT goes down from (2,4): K(2,4), E(3,4), R(4,4), U(5,4), C(6,4)? Conflict with (6,4)=I.
// What about (0,4)=N -> no. What about (6,9)=E (from DIAMETER)?
// Wait let's check our 5 clean words already:
// 1 Across (0,0..5): TABUNG
// 2 Down (0..3, 2): BOLA
// 3 Across (2, 0..6): PELUKIS
// 4 Down (2..8, 6): SELIMUT
// 5 Across (6, 3..10): DIAMETER
// Let's add 2 more clean intersecting words:
// 6 Down from (6, 8)=T: T I N G G I (r6..11, c8)
// 7 Across from (9, 8)=G or (10, 8)=G or (11, 8)=I? At r10, c4..c8: K U B A H? No G. At r9, c5..c9? J A R I N G? J(9,3) A(9,4) R(9,5) I(9,6) N(9,7) G(9,8)!! Wait let's check r8 at c3..7: (8,6)=T from SELIMUT! Wait (8,6)=T touches (9,6)=I, that's fine? No, in crosswords, touching vertically without forming a valid 2-letter word is avoided, so let's put JARING at r10 or r11? Wait (10,8)=G too! At r10, c3..8: J(10,3) A(10,4) R(10,5) I(10,6) N(10,7) G(10,8)! Let's check r9 at c3..7: empty! r11 at c3..7: empty! And (10,8)=G intersects TINGGI!
// And one more! At (10,3)=J or (10,4)=A -> K U B A H? No, at (10,4)=A: A L A S -> (10,4)=A, (11,4)=L, wait ALAS is 4 letters going down would need r10..13. What about going UP? No, top-down only. What about K U B A H at r8..12? Wait (6,4)=I.
// What about P I (PI = 3,14) or K U B A H crossing JARING? No, we have 7 solid, zero-collision words in a 12x11 grid:
// 1 Across: TABUNG (Beduk masjid berbentuk bangun ruang ...)
// 2 Down: BOLA (Kubah masjid merupakan bangun setengah ...)
// 3 Across: PELUKIS (Garis miring pada selimut kerucut disebut garis ...)
// 4 Down: SELIMUT (Sisi lengkung pada tabung atau kerucut yang membungkus alas)
// 5 Across: DIAMETER (Garis tengah lingkaran yang panjangnya dua kali jari-jari)
// 6 Down: TINGGI (Jarak tegak lurus dari pusat alas ke tutup tabung atau puncak kerucut)
// 7 Across: JARING (Bentangan bangun ruang pada bidang datar disebut ...-jaring)
// Wait let's add 8 Down: KERUCUT! Where can KERUCUT go?
// Look at (2,6)=S, (6,6)=M, (10,4)=A... What about from (6,10)=R (end of DIAMETER) -> wait R is index 2 in KERUCUT! So K(4,10), E(5,10), R(6,10), U(7,10), C(8,10), U(9,10), T(10,10)!
// Let's check c9 at r4..10: only (6,9)=E (intersects DIAMETER horizontally at c10, which is fine!). c10 at r0..3 is empty. Completely collision-free!
// Let's verify 8 Down KERUCUT: (4,10)=K, (5,10)=E, (6,10)=R, (7,10)=U, (8,10)=C, (9,10)=U, (10,10)=T!
// That gives 8 authentic Grade IX Bangun Ruang Sisi Lengkung words with 100% valid intersections and zero unintended adjacent letters!

export const CROSSWORD_ROWS = 12;
export const CROSSWORD_COLS = 11;

export const CROSSWORD_CLUES: CrosswordClue[] = [
  {
    number: 1,
    direction: 'across',
    row: 0,
    col: 0,
    answer: 'TABUNG',
    clue: 'Beduk masjid memiliki dua tutup lingkaran kongruen berbentuk bangun ruang ...',
  },
  {
    number: 2,
    direction: 'down',
    row: 0,
    col: 2,
    answer: 'BOLA',
    clue: 'Kubah masjid yang melengkung sempurna merupakan bentuk setengah ...',
  },
  {
    number: 3,
    direction: 'across',
    row: 2,
    col: 0,
    answer: 'PELUKIS',
    clue: 'Garis miring s = √(r² + t²) pada kerucut disebut garis ...',
  },
  {
    number: 4,
    direction: 'down',
    row: 2,
    col: 6,
    answer: 'SELIMUT',
    clue: 'Sisi lengkung tabung yang jika dibuka berbentuk persegi panjang berukuran 2πr × t',
  },
  {
    number: 5,
    direction: 'across',
    row: 6,
    col: 3,
    answer: 'DIAMETER',
    clue: 'Garis tengah alas lingkaran yang panjangnya sama dengan 2 × jari-jari',
  },
  {
    number: 6,
    direction: 'down',
    row: 6,
    col: 8,
    answer: 'TINGGI',
    clue: 'Jarak tegak lurus antara pusat alas dan titik puncak kerucut atau tutup tabung',
  },
  {
    number: 7,
    direction: 'across',
    row: 10,
    col: 3,
    answer: 'JARING',
    clue: 'Bentangan permukaan bangun ruang pada bidang datar disebut ...-jaring',
  },
  {
    number: 8,
    direction: 'down',
    row: 4,
    col: 10,
    answer: 'KERUCUT',
    clue: 'Bangun ruang bervolume ⅓πr²t seperti tudung saji dan puncak menara',
  },
];

// ============================================================
// GAME B: COCOKKAN OBJEK
// ============================================================
export interface MatchObjectItem {
  id: string;
  objectName: string;
  context: string;
  solidId: 'tabung' | 'setengah_bola' | 'kerucut' | 'gabungan';
  solidLabel: string;
  formulaHint: string;
}

export const MATCH_GAME_ITEMS: MatchObjectItem[] = [
  {
    id: 'beduk',
    objectName: 'Beduk Serambi Masjid',
    context: 'Penanda masuk waktu salat dari kayu dan kulit',
    solidId: 'tabung',
    solidLabel: 'Tabung (Silinder)',
    formulaHint: 'V = πr²t',
  },
  {
    id: 'kubah',
    objectName: 'Kubah Utama Masjid',
    context: 'Atap melengkung di atas ruang salat utama',
    solidId: 'setengah_bola',
    solidLabel: 'Setengah Bola',
    formulaHint: 'L = 2πr²',
  },
  {
    id: 'tudung',
    objectName: 'Tudung Saji & Nasi Tumpeng',
    context: 'Anyaman bambu penutup hidangan kenduri',
    solidId: 'kerucut',
    solidLabel: 'Kerucut',
    formulaHint: 'V = ⅓πr²t',
  },
  {
    id: 'menara',
    objectName: 'Menara Masjid Lengkap',
    context: 'Badan silinder dengan atap kerucut/kubah di puncak',
    solidId: 'gabungan',
    solidLabel: 'Gabungan Bangun Ruang',
    formulaHint: 'V_total = V₁ + V₂',
  },
];

// ============================================================
// GAME C: SUSUN BANGUN RUANG (NET ASSEMBLY)
// ============================================================
export interface NetPuzzle {
  id: string;
  targetName: string;
  shapeType: ShapeType;
  prompt: string;
  availablePieces: { id: string; label: string; detail: string }[];
  requiredPieceIds: string[];
  explanation: string;
}

export const NET_PUZZLES: NetPuzzle[] = [
  {
    id: 'net-tabung',
    targetName: 'Beduk Masjid (Tabung)',
    shapeType: 'tabung',
    prompt: 'Pilih komponen jaring-jaring yang tepat untuk menyusun sebuah Tabung tertutup sempurna!',
    availablePieces: [
      { id: 'lingkaran_alas', label: 'Lingkaran Alas (πr²)', detail: 'Jari-jari r' },
      { id: 'lingkaran_tutup', label: 'Lingkaran Tutup (πr²)', detail: 'Kongruen dengan alas' },
      { id: 'persegi_panjang', label: 'Persegi Panjang (2πr × t)', detail: 'Selimut tabung' },
      { id: 'juring', label: 'Juring Lingkaran', detail: 'Berjari-jari s' },
      { id: 'segitiga', label: 'Segitiga Sama Kaki', detail: 'Alas 2r' },
    ],
    requiredPieceIds: ['lingkaran_alas', 'lingkaran_tutup', 'persegi_panjang'],
    explanation:
      'Jaring-jaring tabung terdiri atas 2 lingkaran kongruen (alas dan tutup) serta 1 persegi panjang berpanjang keliling lingkaran (2πr) dan lebar t.',
  },
  {
    id: 'net-kerucut',
    targetName: 'Tudung Saji / Atap Menara (Kerucut)',
    shapeType: 'kerucut',
    prompt: 'Pilih komponen jaring-jaring untuk membentuk Kerucut tertutup!',
    availablePieces: [
      { id: 'lingkaran_alas', label: '1 Lingkaran Alas (πr²)', detail: 'Jari-jari r' },
      { id: 'juring', label: '1 Juring Lingkaran (πrs)', detail: 'Jari-jari = garis pelukis s' },
      { id: 'persegi_panjang', label: 'Persegi Panjang', detail: 'Panjang 2πr' },
      { id: 'lingkaran_tutup', label: 'Lingkaran Tutup Kedua', detail: 'Kongruen' },
    ],
    requiredPieceIds: ['lingkaran_alas', 'juring'],
    explanation:
      'Jaring-jaring kerucut tersusun dari 1 lingkaran alas dan 1 juring lingkaran yang busurnya sama dengan keliling alas (2πr).',
  },
  {
    id: 'net-gabungan',
    targetName: 'Menara Kubah (Tabung + Setengah Bola)',
    shapeType: 'gabungan',
    prompt: 'Pilih komponen penyusun permukaan luar Menara Kubah (tanpa bidang berimpit di dalam)!',
    availablePieces: [
      { id: 'lingkaran_alas', label: 'Lingkaran Alas Menara', detail: 'Penopang dasar' },
      { id: 'persegi_panjang', label: 'Selimut Tabung (2πrt)', detail: 'Badan menara' },
      { id: 'kubah_lengkung', label: 'Kulit Setengah Bola (2πr²)', detail: 'Mahkota kubah' },
      { id: 'juring', label: 'Juring Kerucut', detail: 'Atap lancip' },
    ],
    requiredPieceIds: ['lingkaran_alas', 'persegi_panjang', 'kubah_lengkung'],
    explanation:
      'Permukaan luar menara kubah tersusun dari alas dasar (jika terbuka/tertutup dasar), selimut tabung, dan kulit setengah bola. Bidang pertemuan tabung dan kubah berimpit di dalam!',
  },
];

// ============================================================
// GAME E: TANTANGAN HITUNG CEPAT
// ============================================================
export interface SpeedMathQuestion {
  id: string;
  meeting: 1 | 2 | 3;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const SPEED_MATH_BANK: SpeedMathQuestion[] = [
  {
    id: 'sm1',
    meeting: 1,
    question: 'Sebuah beduk tabung berjari-jari 7 cm dan tinggi 10 cm (π = 22/7). Berapakah luas selimutnya?',
    options: ['440 cm²', '220 cm²', '154 cm²', '748 cm²'],
    correctIndex: 0,
    explanation: 'L_selimut = 2πrt = 2 × (22/7) × 7 × 10 = 440 cm².',
  },
  {
    id: 'sm2',
    meeting: 2,
    question: 'Kubah masjid setengah bola berdiameter 14 m (π = 22/7). Berapakah luas permukaan luar kubah?',
    options: ['154 m²', '308 m²', '616 m²', '462 m²'],
    correctIndex: 1,
    explanation: 'r = 14 ÷ 2 = 7 m. L_kubah = 2πr² = 2 × (22/7) × 7² = 308 m².',
  },
  {
    id: 'sm3',
    meeting: 2,
    question: 'Kerucut memiliki jari-jari r = 6 cm dan tinggi t = 8 cm. Berapakah panjang garis pelukis s?',
    options: ['10 cm', '12 cm', '14 cm', '48 cm'],
    correctIndex: 0,
    explanation: 's = √(r² + t²) = √(6² + 8²) = √(36 + 64) = √100 = 10 cm.',
  },
  {
    id: 'sm4',
    meeting: 1,
    question: 'Berapakah volume sebuah wadah air tabung berjari-jari 7 cm dan tinggi 20 cm (π = 22/7)?',
    options: ['1.540 cm³', '3.080 cm³', '880 cm³', '4.400 cm³'],
    correctIndex: 1,
    explanation: 'V = πr²t = (22/7) × 7 × 7 × 20 = 154 × 20 = 3.080 cm³.',
  },
  {
    id: 'sm5',
    meeting: 2,
    question: 'Sebuah tumpeng kerucut berjari-jari 7 cm dan tinggi 12 cm (π = 22/7). Berapakah volumenya?',
    options: ['1.848 cm³', '616 cm³', '308 cm³', '924 cm³'],
    correctIndex: 1,
    explanation: 'V = ⅓πr²t = ⅓ × (22/7) × 7 × 7 × 12 = 154 × 4 = 616 cm³.',
  },
  {
    id: 'sm6',
    meeting: 2,
    question: 'Jika jari-jari sebuah bola adalah 3 cm (π = 3,14), berapakah luas permukaan bola penuh?',
    options: ['28,26 cm²', '56,52 cm²', '113,04 cm²', '84,78 cm²'],
    correctIndex: 2,
    explanation: 'L_bola = 4πr² = 4 × 3,14 × 3² = 4 × 3,14 × 9 = 113,04 cm².',
  },
  {
    id: 'sm7',
    meeting: 3,
    question: 'Setengah bola PADAT (pejal) berjari-jari r = 7 cm (π = 22/7). Berapakah total luas permukaannya?',
    options: ['308 cm²', '462 cm²', '616 cm²', '154 cm²'],
    correctIndex: 1,
    explanation: 'Setengah bola padat memiliki kulit lengkung (2πr²) + penampang datar (πr²) = 3πr² = 3 × 154 = 462 cm².',
  },
  {
    id: 'sm8',
    meeting: 3,
    question: 'Kerucut memiliki r = 7 cm dan garis pelukis s = 25 cm (π = 22/7). Luas selimut kerucut adalah ...',
    options: ['550 cm²', '704 cm²', '154 cm²', '1.100 cm²'],
    correctIndex: 0,
    explanation: 'L_selimut = πrs = (22/7) × 7 × 25 = 550 cm².',
  },
];

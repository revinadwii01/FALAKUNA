import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  HelpCircle,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import {
  CROSSWORD_CLUES,
  CROSSWORD_COLS,
  CROSSWORD_ROWS,
  MATCH_GAME_ITEMS,
  NET_PUZZLES,
} from '../data/mathContent';
import { GeometryExplorer3D } from '../three/GeometryExplorer3D';
import { GuideCharacter } from './GuideCharacter';
import { useProgress } from '../context/ProgressContext';
import { ShapeType, SolidPartId } from '../types/falakuna';
import { audioEngine } from '../utils/audioEngine';

type GameTab = 'rakit3d' | 'tts' | 'cocokkan' | 'susun' | 'tebak3d' | 'cepat';

export const GerbangPengetahuan: React.FC<{
  onOpenRecap: () => void;
  onGoToMeetings?: () => void;
  embedded?: boolean;
}> = ({ onOpenRecap, onGoToMeetings, embedded = false }) => {
  const { state, recordGameScore } = useProgress();
  const [activeGame, setActiveGame] = useState<GameTab>('rakit3d');

  return (
    <div className="space-y-4">
      {/* Compact Arena Strip */}
      <div className="bg-white border-2 border-[#D4A12A] rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#043927]">
            Arena 6 Permainan Matematika Falakuna
          </h2>
          <p className="text-xs text-[#2B4C40]">
            Pilih permainan di bawah untuk melatih Tabung, ½ Bola, Kerucut, dan Gabungan, lalu tekan Selanjutnya jika sudah selesai!
          </p>
        </div>

        {!embedded && (
          <div className="flex flex-wrap items-center gap-2">
            {onGoToMeetings && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  onGoToMeetings();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-full bg-[#F4F8FA] border border-[#CBD5E1] text-[#043927] hover:bg-[#EAF8F1] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#085A3F]" />
                <span>Kembali ke Materi</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onOpenRecap();
              }}
              className="falakuna-ribbon-gold inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-full text-[#043927] cursor-pointer"
            >
              <Trophy className="w-4 h-4" />
              <span>Rekap & Lencana ({state.points} Poin)</span>
            </button>
          </div>
        )}
      </div>

      {/* 6 Game Selector Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-white border-2 border-[#D4A12A] rounded-2xl shadow-sm">
        {(
          [
            { id: 'rakit3d', label: 'A. Rakit Masjid 3D (Baru!)' },
            { id: 'tts', label: 'B. Teka-Teki Silang' },
            { id: 'cocokkan', label: 'C. Cocokkan Objek' },
            { id: 'susun', label: 'D. Susun Bangun Ruang' },
            { id: 'tebak3d', label: 'E. Tebak Bagian 3D' },
            { id: 'cepat', label: 'F. Hitung Cepat' },
          ] as { id: GameTab; label: string }[]
        ).map((tab) => {
          const best = state.gameScores[tab.id] || 0;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setActiveGame(tab.id);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeGame === tab.id
                  ? 'falakuna-btn-emerald text-[#FFE066]'
                  : 'text-[#043927] hover:bg-[#EAF8F1]'
              }`}
            >
              <span>{tab.label}</span>
              {best > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-[#FFE066] text-[#043927] text-[10px] font-bold">
                  {best}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Game Container */}
      <div className="bg-white border-2 border-[#D4A12A] rounded-2xl p-5 sm:p-6 shadow-sm">
        {activeGame === 'rakit3d' && (
          <RakitMasjid3DGame onScore={(s) => recordGameScore('rakit3d', s)} />
        )}
        {activeGame === 'tts' && (
          <CrosswordGame onScore={(s) => recordGameScore('tts', s)} />
        )}
        {activeGame === 'cocokkan' && (
          <MatchGame onScore={(s) => recordGameScore('cocokkan', s)} />
        )}
        {activeGame === 'susun' && (
          <AssembleNetGame onScore={(s) => recordGameScore('susun', s)} />
        )}
        {activeGame === 'tebak3d' && (
          <GuessPart3DGame onScore={(s) => recordGameScore('tebak3d', s)} />
        )}
        {activeGame === 'cepat' && (
          <SpeedMathGame onScore={(s) => recordGameScore('cepat', s)} />
        )}
      </div>
    </div>
  );
};

// ============================================================================
// GAME A: TEKA-TEKI SILANG MATEMATIKA
// ============================================================================
const CrosswordGame: React.FC<{ onScore: (score: number) => void }> = ({ onScore }) => {
  // Build expected solution map
  const solutionGrid = useMemo(() => {
    const grid: (string | null)[][] = Array.from({ length: CROSSWORD_ROWS }, () =>
      Array(CROSSWORD_COLS).fill(null)
    );
    const numbers: Record<string, number> = {};
    CROSSWORD_CLUES.forEach((clue) => {
      numbers[`${clue.row}-${clue.col}`] = clue.number;
      for (let i = 0; i < clue.answer.length; i++) {
        const r = clue.direction === 'across' ? clue.row : clue.row + i;
        const c = clue.direction === 'across' ? clue.col + i : clue.col;
        grid[r][c] = clue.answer[i];
      }
    });
    return { grid, numbers };
  }, []);

  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  const totalLetters = useMemo(() => {
    let count = 0;
    solutionGrid.grid.forEach((row) =>
      row.forEach((cell) => {
        if (cell) count++;
      })
    );
    return count;
  }, [solutionGrid]);

  const handleChange = (r: number, c: number, val: string) => {
    const ch = val.toUpperCase().replace(/[^A-Z]/g, '').slice(-1);
    setInputs((prev) => ({ ...prev, [`${r}-${c}`]: ch }));
    setChecked(false);
  };

  const handleCheck = () => {
    let correctCount = 0;
    solutionGrid.grid.forEach((row, r) =>
      row.forEach((cell, c) => {
        if (cell && (inputs[`${r}-${c}`] || '') === cell) {
          correctCount++;
        }
      })
    );
    setChecked(true);
    const score = Math.round((correctCount / totalLetters) * 160);
    onScore(score);
    if (correctCount === totalLetters) {
      audioEngine.playSuccess();
      setResultMsg(
        `Sempurna! Semua ${totalLetters} huruf benar. Kamu memperoleh ${score} poin!`
      );
    } else {
      audioEngine.playClick();
      setResultMsg(
        `${correctCount} dari ${totalLetters} kotak sudah tepat (Skor sementara: ${score} poin). Kotak berwarna merah masih perlu diperbaiki.`
      );
    }
  };

  const handleRevealHint = () => {
    audioEngine.playClick();
    for (let r = 0; r < CROSSWORD_ROWS; r++) {
      for (let c = 0; c < CROSSWORD_COLS; c++) {
        const expected = solutionGrid.grid[r][c];
        if (expected && inputs[`${r}-${c}`] !== expected) {
          setInputs((prev) => ({ ...prev, [`${r}-${c}`]: expected }));
          setChecked(false);
          return;
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#043927]">
            A. Teka-Teki Silang Bangun Ruang Sisi Lengkung
          </h2>
          <p className="text-xs text-[#4A635A]">
            Isilah kotak mendatar dan menurun berdasarkan istilah serta rumus kelas IX SMP.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRevealHint}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#D9CEB8] text-[#9A7412] hover:bg-[#F3EDE0] cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Buka 1 Huruf</span>
          </button>
          <button
            type="button"
            onClick={handleCheck}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#065F46] text-[#FAF7F0] hover:bg-[#043927] cursor-pointer"
          >
            Periksa Jawaban
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Crossword Grid */}
        <div className="lg:col-span-6 overflow-x-auto pb-2">
          <div
            className="inline-grid gap-1 bg-[#043927] p-2.5 rounded-xl"
            style={{ gridTemplateColumns: `repeat(${CROSSWORD_COLS}, minmax(26px, 34px))` }}
          >
            {solutionGrid.grid.map((row, r) =>
              row.map((cell, c) => {
                const key = `${r}-${c}`;
                if (!cell) {
                  return <div key={key} className="w-7 h-7 sm:w-8 sm:h-8 bg-[#043927]" />;
                }
                const num = solutionGrid.numbers[key];
                const val = inputs[key] || '';
                const isRight = checked && val === cell;
                const isWrong = checked && val !== cell;
                return (
                  <div key={key} className="relative w-7 h-7 sm:w-8 sm:h-8">
                    {num && (
                      <span className="absolute top-0.5 left-0.5 text-[9px] font-bold text-[#065F46] pointer-events-none leading-none">
                        {num}
                      </span>
                    )}
                    <input
                      type="text"
                      maxLength={1}
                      value={val}
                      onChange={(e) => handleChange(r, c, e.target.value)}
                      aria-label={`Baris ${r + 1} Kolom ${c + 1}`}
                      className={`w-full h-full text-center font-math text-xs sm:text-sm font-bold uppercase rounded border focus:outline-none focus:ring-2 focus:ring-[#C59B27] ${
                        isRight
                          ? 'bg-[#D1FAE5] border-[#059669] text-[#043927]'
                          : isWrong
                            ? 'bg-[#FEE2E2] border-[#DC2626] text-[#991B1B]'
                            : 'bg-[#FAF7F0] border-[#D9CEB8] text-[#043927]'
                      }`}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Clues */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#065F46]">
              Mendatar
            </h3>
            <div className="space-y-2">
              {CROSSWORD_CLUES.filter((c) => c.direction === 'across').map((c) => (
                <div
                  key={c.number}
                  className="p-2.5 rounded-lg bg-[#FAF7F0] border border-[#E6DEC9] text-xs"
                >
                  <span className="font-bold text-[#043927]">{c.number}. </span>
                  <span className="text-[#11241E]">{c.clue}</span>
                  <span className="text-[#4A635A] ml-1">({c.answer.length} huruf)</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#065F46]">
              Menurun
            </h3>
            <div className="space-y-2">
              {CROSSWORD_CLUES.filter((c) => c.direction === 'down').map((c) => (
                <div
                  key={c.number}
                  className="p-2.5 rounded-lg bg-[#FAF7F0] border border-[#E6DEC9] text-xs"
                >
                  <span className="font-bold text-[#043927]">{c.number}. </span>
                  <span className="text-[#11241E]">{c.clue}</span>
                  <span className="text-[#4A635A] ml-1">({c.answer.length} huruf)</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {resultMsg && (
        <div className="p-3.5 rounded-xl bg-[#EBF3EF] border border-[#065F46]/30 text-xs sm:text-sm font-medium text-[#043927]">
          {resultMsg}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// GAME B: COCOKKAN OBJEK NYATA DENGAN BANGUN RUANG
// ============================================================================
const MatchGame: React.FC<{ onScore: (score: number) => void }> = ({ onScore }) => {
  const [selectedObj, setSelectedObj] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const solidOptions = [
    { id: 'setengah_bola', label: 'Setengah Bola', formula: 'L = 2πr²' },
    { id: 'gabungan', label: 'Gabungan Bangun Ruang', formula: 'V_total = V₁ + V₂' },
    { id: 'tabung', label: 'Tabung (Silinder)', formula: 'V = πr²t' },
    { id: 'kerucut', label: 'Kerucut', formula: 'V = ⅓πr²t' },
  ];

  const handlePickSolid = (solidId: string) => {
    if (!selectedObj) {
      setFeedback('Pilih salah satu objek nyata di sebelah kiri terlebih dahulu.');
      return;
    }
    const item = MATCH_GAME_ITEMS.find((i) => i.id === selectedObj);
    if (!item) return;

    if (item.solidId === solidId) {
      audioEngine.playSuccess();
      const next = { ...matches, [item.id]: solidId };
      setMatches(next);
      setSelectedObj(null);
      const count = Object.keys(next).length;
      const pts = count * 30;
      onScore(pts);
      setFeedback(
        count === MATCH_GAME_ITEMS.length
          ? `Alhamdulillah! Semua ${count} objek cocok dengan sempurna (+${pts} poin)!`
          : `Benar! ${item.objectName} adalah ${item.solidLabel} (${item.formulaHint}).`
      );
    } else {
      audioEngine.playError();
      setFeedback(
        `Kurang tepat untuk ${item.objectName}. Perhatikan ciri bentuk alas, selimut, dan puncaknya!`
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-[#043927]">
            B. Cocokkan Objek Nyata dengan Bangun Ruang
          </h2>
          <p className="text-xs text-[#4A635A]">
            Klik objek di kolom kiri, lalu klik pasangan bangun ruang dan rumusnya di kolom kanan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            setMatches({});
            setSelectedObj(null);
            setFeedback(null);
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D9CEB8] text-[#4A635A] hover:bg-[#F3EDE0] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Ulangi</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#065F46]">
            1. Pilih Objek Nyata
          </h3>
          {MATCH_GAME_ITEMS.map((item) => {
            const matched = Boolean(matches[item.id]);
            const active = selectedObj === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={matched}
                onClick={() => {
                  audioEngine.playClick();
                  setSelectedObj(item.id);
                }}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  matched
                    ? 'bg-[#EBF3EF] border-[#059669]/40 opacity-80'
                    : active
                      ? 'bg-[#065F46] text-[#FAF7F0] border-[#043927]'
                      : 'bg-[#FAF7F0] border-[#D9CEB8] hover:bg-[#F3EDE0]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">{item.objectName}</span>
                  {matched && <CheckCircle2 className="w-4 h-4 text-[#059669]" />}
                </div>
                <p
                  className={`text-xs mt-0.5 ${
                    active ? 'text-[#FAF7F0]/80' : 'text-[#4A635A]'
                  }`}
                >
                  {item.context}
                </p>
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#065F46]">
            2. Pasangkan Bangun Ruang
          </h3>
          {solidOptions.map((opt) => {
            const used = Object.values(matches).includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                disabled={used}
                onClick={() => handlePickSolid(opt.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  used
                    ? 'bg-[#EBF3EF] border-[#059669]/40 opacity-75'
                    : 'bg-[#FAF7F0] border-[#D9CEB8] hover:border-[#C59B27] hover:bg-[#F3EDE0]'
                }`}
              >
                <p className="text-sm font-bold text-[#043927]">{opt.label}</p>
                <p className="font-math text-xs text-[#065F46] mt-0.5">{opt.formula}</p>
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#C59B27]/50 text-xs sm:text-sm text-[#043927]">
          {feedback}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// GAME C: SUSUN BANGUN RUANG (JARING-JARING)
// ============================================================================
const AssembleNetGame: React.FC<{ onScore: (score: number) => void }> = ({ onScore }) => {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [assembled, setAssembled] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const puzzle = NET_PUZZLES[puzzleIdx];

  const togglePiece = (id: string) => {
    audioEngine.playClick();
    setAssembled(false);
    setFeedback(null);
    setPicked((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const checkAssembly = () => {
    const req = [...puzzle.requiredPieceIds].sort();
    const cur = [...picked].sort();
    const ok = req.length === cur.length && req.every((v, i) => v === cur[i]);
    if (ok) {
      audioEngine.playSuccess();
      setAssembled(true);
      onScore((puzzleIdx + 1) * 45);
      setFeedback(`Berhasil tersusun! ${puzzle.explanation}`);
    } else {
      audioEngine.playError();
      setFeedback(
        'Komponen belum tepat. Perhatikan jumlah lingkaran alas/tutup dan jenis sisi lengkung penyusunnya!'
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-[#043927]">
            C. Susun Komponen Jaring-Jaring Bangun Ruang
          </h2>
          <p className="text-xs text-[#4A635A]">
            Pilih bagian-bagian datar dan lengkung yang tepat lalu lipat menjadi objek 3D utuh!
          </p>
        </div>
        <div className="flex gap-1.5">
          {NET_PUZZLES.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setPuzzleIdx(idx);
                setPicked([]);
                setAssembled(false);
                setFeedback(null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                idx === puzzleIdx
                  ? 'bg-[#065F46] text-[#FAF7F0]'
                  : 'bg-[#F3EDE0] text-[#11241E]'
              }`}
            >
              Tahap {idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#D9CEB8]">
            <p className="text-xs font-semibold text-[#065F46]">Target: {puzzle.targetName}</p>
            <p className="text-sm font-medium text-[#043927] mt-1">{puzzle.prompt}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {puzzle.availablePieces.map((piece) => {
              const isPicked = picked.includes(piece.id);
              return (
                <button
                  key={piece.id}
                  type="button"
                  onClick={() => togglePiece(piece.id)}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    isPicked
                      ? 'bg-[#065F46] text-[#FAF7F0] border-[#043927]'
                      : 'bg-white border-[#D9CEB8] hover:bg-[#F3EDE0]'
                  }`}
                >
                  <p className="text-xs font-bold">{piece.label}</p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      isPicked ? 'text-[#D4AF37]' : 'text-[#4A635A]'
                    }`}
                  >
                    {piece.detail}
                  </p>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={checkAssembly}
            className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#C59B27] text-[#043927] hover:bg-[#B48318] transition-colors cursor-pointer"
          >
            Susun & Lipat Jadi 3D
          </button>

          {feedback && (
            <div
              className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                assembled
                  ? 'bg-[#EBF3EF] border-[#059669]/40 text-[#043927]'
                  : 'bg-[#FEF2F2] border-[#DC2626]/30 text-[#7F1D1D]'
              }`}
            >
              {feedback}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 h-[320px] sm:h-[360px] rounded-2xl overflow-hidden border border-[#D9CEB8] bg-[#F5EFE2] relative">
          <GeometryExplorer3D
            shape={puzzle.shapeType}
            radiusParam={7}
            heightParam={16}
            explodeAmount={assembled ? 0 : 0.75}
            showNet={!assembled && (puzzle.shapeType === 'tabung' || puzzle.shapeType === 'kerucut')}
            showCrossSection={false}
            showDimensions={assembled}
          />
          <div className="absolute top-3 left-3 bg-[#FAF7F0]/95 border border-[#D9CEB8] rounded-lg px-3 py-1 text-xs font-semibold text-[#043927] pointer-events-none">
            {assembled ? `Tersusun: ${puzzle.targetName}` : 'Jaring-Jaring Terbuka (Menunggu Perakitan)'}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// GAME D: TEBAK BAGIAN BANGUN (INTERAKTIF 3D RAYCAST)
// ============================================================================
const GUESS_TASKS: {
  shape: ShapeType;
  targetPart: SolidPartId;
  prompt: string;
  hint: string;
}[] = [
  {
    shape: 'tabung',
    targetPart: 'selimut',
    prompt: 'Klik langsung bagian SELIMUT TABUNG pada model Beduk 3D!',
    hint: 'Badan kayu melengkung di bagian tengah.',
  },
  {
    shape: 'setengah_bola',
    targetPart: 'penampang',
    prompt: 'Klik BIDANG PENAMPANG LINGKARAN pada alas kubah setengah bola!',
    hint: 'Putar kamera ke bawah atau lihat bidang hijau datar lingkaran.',
  },
  {
    shape: 'kerucut',
    targetPart: 'puncak',
    prompt: 'Klik TITIK PUNCAK KERUCUT pada model 3D!',
    hint: 'Ujung emas paling atas tempat garis pelukis bertemu.',
  },
  {
    shape: 'gabungan',
    targetPart: 'menara_kerucut',
    prompt: 'Klik ATAP KERUCUT pada menara samping model gabungan masjid!',
    hint: 'Puncak runcing di atas tiang menara sebelah kanan.',
  },
];

const GuessPart3DGame: React.FC<{ onScore: (score: number) => void }> = ({ onScore }) => {
  const [taskIdx, setTaskIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [pickedPart, setPickedPart] = useState<SolidPartId | null>(null);

  const task = GUESS_TASKS[taskIdx];

  const handlePick = (partId: SolidPartId, label: string) => {
    setPickedPart(partId);
    if (partId === task.targetPart) {
      audioEngine.playSuccess();
      const nextScore = score + 35;
      setScore(nextScore);
      onScore(nextScore);
      setFeedback({ ok: true, msg: `Tepat! Kamu mengklik ${label}. (+35 poin)` });
    } else {
      audioEngine.playError();
      setFeedback({
        ok: false,
        msg: `Kamu mengklik ${label}. Petunjuk: ${task.hint}`,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-[#043927]">
            D. Tebak Bagian Bangun Ruang 3D
          </h2>
          <p className="text-xs text-[#4A635A]">
            Putar objek 3D lalu klik tepat pada bagian unsur bangun ruang yang diminta!
          </p>
        </div>
        <span className="text-xs font-math font-semibold text-[#065F46]">
          Tantangan {taskIdx + 1}/{GUESS_TASKS.length} · Skor: {score}
        </span>
      </div>

      <div className="p-4 rounded-xl bg-[#043927] text-[#FAF7F0] flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold">{task.prompt}</p>
        {feedback?.ok && (
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setTaskIdx((i) => (i + 1) % GUESS_TASKS.length);
              setFeedback(null);
              setPickedPart(null);
            }}
            className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-[#D4AF37] text-[#043927] cursor-pointer"
          >
            Soal Berikutnya
          </button>
        )}
      </div>

      <div className="h-[360px] w-full rounded-2xl overflow-hidden border border-[#D9CEB8] bg-[#F5EFE2]">
        <GeometryExplorer3D
          shape={task.shape}
          radiusParam={7}
          heightParam={18}
          explodeAmount={0}
          showNet={false}
          showCrossSection={task.shape === 'setengah_bola'}
          showDimensions={false}
          highlightedPart={pickedPart}
          onPartClick={handlePick}
        />
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs sm:text-sm ${
            feedback.ok
              ? 'bg-[#EBF3EF] border-[#059669]/40 text-[#043927]'
              : 'bg-[#FEF2F2] border-[#DC2626]/30 text-[#7F1D1D]'
          }`}
        >
          {feedback.msg}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// GAME E: TANTANGAN HITUNG CEPAT
// ============================================================================
const SpeedMathGame: React.FC<{ onScore: (score: number) => void }> = ({ onScore }) => {
  const { effectiveSpeedQuestions } = useProgress();
  const [meetingFilter, setMeetingFilter] = useState<1 | 2 | 3 | 'all'>('all');
  const [duration, setDuration] = useState(90);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(90);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastExplain, setLastExplain] = useState<{ ok: boolean; text: string } | null>(null);

  const bank = useMemo(() => {
    if (meetingFilter === 'all') return effectiveSpeedQuestions;
    const filtered = effectiveSpeedQuestions.filter((q) => q.meeting === meetingFilter);
    return filtered.length > 0 ? filtered : effectiveSpeedQuestions;
  }, [effectiveSpeedQuestions, meetingFilter]);

  useEffect(() => {
    if (!running) return;
    if (timeLeft <= 0) {
      setRunning(false);
      setFinished(true);
      onScore(score);
      return;
    }
    const timer = window.setInterval(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [running, timeLeft, score, onScore]);

  const startGame = () => {
    audioEngine.playClick();
    setTimeLeft(duration);
    setQIdx(0);
    setScore(0);
    setStreak(0);
    setLastExplain(null);
    setFinished(false);
    setRunning(true);
  };

  const q = bank[qIdx % bank.length];

  const handleAnswer = (optIdx: number) => {
    if (!running) return;
    if (optIdx === q.correctIndex) {
      audioEngine.playSuccess();
      const nextStreak = streak + 1;
      const gained = 25 + nextStreak * 5;
      const nextScore = score + gained;
      setStreak(nextStreak);
      setScore(nextScore);
      onScore(nextScore);
      setLastExplain({ ok: true, text: `Benar (+${gained} poin)! ${q.explanation}` });
    } else {
      audioEngine.playError();
      setStreak(0);
      setLastExplain({
        ok: false,
        text: `Belum tepat. Pembahasan: ${q.explanation}`,
      });
    }

    if (qIdx + 1 >= bank.length) {
      setRunning(false);
      setFinished(true);
    } else {
      setQIdx((i) => i + 1);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#043927]">
            E. Tantangan Hitung Cepat
          </h2>
          <p className="text-xs sm:text-sm text-[#354F46]">
            Uji ketelitianmu berhitung luas permukaan dan volume sebelum waktu habis!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={String(meetingFilter)}
            disabled={running}
            onChange={(e) => {
              const val = e.target.value;
              setMeetingFilter(val === 'all' ? 'all' : (Number(val) as 1 | 2 | 3));
            }}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[#D9CEB8] bg-white text-[#043927]"
          >
            <option value="all">Semua Pertemuan ({effectiveSpeedQuestions.length} soal)</option>
            <option value="1">Pertemuan 1 (Tabung)</option>
            <option value="2">Pertemuan 2 (Kerucut & Bola)</option>
            <option value="3">Pertemuan 3 (Gabungan)</option>
          </select>

          <select
            value={duration}
            disabled={running}
            onChange={(e) => {
              const v = Number(e.target.value);
              setDuration(v);
              setTimeLeft(v);
            }}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[#D9CEB8] bg-white text-[#043927]"
          >
            <option value={60}>60 detik</option>
            <option value={90}>90 detik</option>
            <option value={120}>120 detik</option>
          </select>
        </div>
      </div>

      {!running && !finished && (
        <div className="p-6 rounded-2xl bg-[#FAF7F0] border border-[#D9CEB8] text-center space-y-4">
          <GuideCharacter
            character="rayyan"
            message="Ingat pesan ketelitian dalam berhitung (QS. Al-Qamar: 49). Periksa apakah yang diketahui jari-jari r atau diameter d, serta perhatikan satuannya!"
          />
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-xl bg-[#065F46] text-[#FAF7F0] hover:bg-[#043927] cursor-pointer"
          >
            <Play className="w-4 h-4 text-[#D4AF37]" />
            <span>Mulai Tantangan ({duration} Detik)</span>
          </button>
        </div>
      )}

      {running && q && (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#043927] text-[#FAF7F0] text-xs sm:text-sm font-math">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#D4AF37]" />
              <span>Sisa Waktu: {timeLeft} detik</span>
            </span>
            <span>Soal {qIdx + 1}/{bank.length}</span>
            <span className="text-[#D4AF37]">Skor: {score} (Beruntun {streak}x)</span>
          </div>

          <div className="p-5 rounded-xl bg-[#FAF7F0] border border-[#D9CEB8] space-y-4">
            <p className="text-xs font-semibold text-[#065F46]">Pertemuan {q.meeting}</p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#043927]">{q.question}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((opt, idx) => (
                <button
                  key={`${q.id}-${idx}`}
                  type="button"
                  onClick={() => handleAnswer(idx)}
                  className="p-3.5 text-left rounded-xl bg-white border border-[#D9CEB8] hover:border-[#065F46] hover:bg-[#EBF3EF] font-math text-sm font-semibold text-[#043927] transition-colors cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {lastExplain && (
        <div
          className={`p-3.5 rounded-xl border text-xs sm:text-sm ${
            lastExplain.ok
              ? 'bg-[#EBF3EF] border-[#059669]/40 text-[#043927]'
              : 'bg-[#FEF2F2] border-[#DC2626]/30 text-[#7F1D1D]'
          }`}
        >
          {lastExplain.text}
        </div>
      )}

      {finished && (
        <div className="p-6 rounded-2xl bg-[#EBF3EF] border border-[#065F46]/40 text-center space-y-3">
          <Award className="w-10 h-10 text-[#C59B27] mx-auto" />
          <h3 className="font-display text-2xl font-bold text-[#043927]">
            Tantangan Selesai! Skor Akhir: {score}
          </h3>
          <p className="text-xs sm:text-sm text-[#354F46]">
            Skor terbaikmu otomatis tercatat dalam Rekap Pencapaian FALAKUNA & Rekap Guru.
          </p>
          <button
            type="button"
            onClick={startGame}
            className="px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-[#065F46] text-[#FAF7F0] hover:bg-[#043927] cursor-pointer"
          >
            Main Lagi
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// GAME F: PETUALANGAN RAKIT MASJID 3D (5 POS BANGUN RUANG)
// ============================================================================
interface BuildStage {
  pos: string;
  partName: string;
  shape: ShapeType;
  radius: number;
  height: number;
  question: string;
  options: string[];
  correctIdx: number;
  explain: string;
}

const BUILD_STAGES: BuildStage[] = [
  {
    pos: 'Pos 1 · Serambi Masjid',
    partName: 'Beduk Kayu Jati (Tabung)',
    shape: 'tabung',
    radius: 35,
    height: 100,
    question:
      'Beduk masjid berbentuk tabung berjari-jari 35 cm dan tinggi 100 cm (π = 22/7). Berapa luas selimut beduk?',
    options: ['11.000 cm²', '22.000 cm²', '38.500 cm²', '44.000 cm²'],
    correctIdx: 1,
    explain: 'L_selimut = 2 × π × r × t = 2 × (22/7) × 35 × 100 = 22.000 cm².',
  },
  {
    pos: 'Pos 2 · Pilar Penyangga',
    partName: 'Tiang Pilar Masjid (Tabung)',
    shape: 'tabung',
    radius: 7,
    height: 40,
    question:
      'Satu pilar masjid berbentuk tabung berjari-jari 7 dm dan tinggi 40 dm. Hitung volume beton pilar tersebut!',
    options: ['1.540 dm³', '3.080 dm³', '6.160 dm³', '7.700 dm³'],
    correctIdx: 2,
    explain: 'V = π × r² × t = (22/7) × 7 × 7 × 40 = 154 × 40 = 6.160 dm³.',
  },
  {
    pos: 'Pos 3 · Kubah Utama',
    partName: 'Kubah Setengah Bola Berongga',
    shape: 'setengah_bola',
    radius: 7,
    height: 7,
    question:
      'Kubah utama berongga berdiameter 14 m (r = 7 m). Berapa luas mozaik emas untuk menutupi kulit luar kubah?',
    options: ['154 m²', '308 m²', '462 m²', '616 m²'],
    correctIdx: 1,
    explain: 'Kubah berongga dihitung dengan L = 2 × π × r² = 2 × (22/7) × 49 = 308 m².',
  },
  {
    pos: 'Pos 4 · Puncak Menara',
    partName: 'Atap Menara Kerucut',
    shape: 'kerucut',
    radius: 7,
    height: 24,
    question:
      'Atap menara berbentuk kerucut dengan jari-jari 7 m dan tinggi 24 m. Berapa panjang garis pelukis s?',
    options: ['17 m', '25 m', '31 m', '35 m'],
    correctIdx: 1,
    explain: 'Dengan Teorema Pythagoras: s = √(7² + 24²) = √(49 + 576) = √625 = 25 m.',
  },
  {
    pos: 'Pos 5 · Kompleks Menara Masjid',
    partName: 'Gabungan Tabung + Setengah Bola',
    shape: 'gabungan',
    radius: 7,
    height: 10,
    question:
      'Menara tabung (r = 7 m, t = 10 m) dipasangi kubah ½ bola di atasnya (r = 7 m). Berapa luas permukaan cat luar menara + kubah (tanpa alas)?',
    options: ['440 m²', '616 m²', '748 m²', '902 m²'],
    correctIdx: 2,
    explain:
      'Bidang pertemuan di dalam berimpit tidak dihitung: L = 2πrt + 2πr² = 440 + 308 = 748 m².',
  },
];

const RakitMasjid3DGame: React.FC<{ onScore: (score: number) => void }> = ({ onScore }) => {
  const [stageIdx, setStageIdx] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [builtCount, setBuiltCount] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [finished, setFinished] = useState(false);

  const stage = BUILD_STAGES[stageIdx];

  const handleRestart = () => {
    audioEngine.playClick();
    setStageIdx(0);
    setLives(3);
    setStreak(0);
    setScore(0);
    setBuiltCount(0);
    setFeedback(null);
    setFinished(false);
  };

  const handlePick = (idx: number) => {
    if (finished || feedback?.ok) return;
    if (idx === stage.correctIdx) {
      audioEngine.playSuccess();
      const nextStreak = streak + 1;
      const gained = 45 + nextStreak * 15;
      const nextScore = score + gained;
      setStreak(nextStreak);
      setScore(nextScore);
      setBuiltCount((b) => Math.max(b, stageIdx + 1));
      onScore(nextScore);
      setFeedback({
        ok: true,
        text: `Bagian terpasang! (+${gained} poin · Kombo ${nextStreak}x) ${stage.explain}`,
      });
    } else {
      audioEngine.playError();
      const nextLives = lives - 1;
      setLives(nextLives);
      setStreak(0);
      if (nextLives <= 0) {
        setFinished(true);
        setFeedback({
          ok: false,
          text: `Nyawa habis! Jangan menyerah, ulangi pembangunan masjid dari awal ya.`,
        });
      } else {
        setFeedback({
          ok: false,
          text: `Belum tepat! Nyawa tersisa ${nextLives}. Petunjuk: ${stage.explain}`,
        });
      }
    }
  };

  const handleNextPos = () => {
    audioEngine.playClick();
    if (stageIdx + 1 < BUILD_STAGES.length) {
      setStageIdx((i) => i + 1);
      setFeedback(null);
    } else {
      audioEngine.playBeduk();
      setFinished(true);
    }
  };

  return (
    <div className="space-y-5">
      {/* Game Header & Status HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#043927]">
            A. Petualangan Rakit Masjid 3D (5 Pos Bangun Ruang)
          </h2>
          <p className="text-xs text-[#2B4C40]">
            Jawab tantangan setiap pos untuk memasang seluruh bagian arsitektur Masjid Falakuna!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-xs font-bold text-[#B91C1C]">
            Nyawa: {'❤️'.repeat(Math.max(0, lives))}{'🤍'.repeat(Math.max(0, 3 - lives))}
          </div>
          <div className="falakuna-ribbon-gold px-3.5 py-1.5 rounded-full text-xs font-bold text-[#043927]">
            Skor: {score}
          </div>
        </div>
      </div>

      {/* 5-Pos Progress Stepper */}
      <div className="grid grid-cols-5 gap-2">
        {BUILD_STAGES.map((st, idx) => {
          const done = idx < builtCount;
          const active = idx === stageIdx && !finished;
          return (
            <div
              key={st.pos}
              className={`p-2 rounded-xl border text-center text-[11px] font-bold transition-colors ${
                done
                  ? 'bg-[#EAF8F1] border-[#0D9468] text-[#085A3F]'
                  : active
                    ? 'falakuna-btn-emerald text-[#FFE066]'
                    : 'bg-[#F4F8FA] border-[#CBD5E1] text-[#64748B]'
              }`}
            >
              Pos {idx + 1} {done ? '✓' : ''}
            </div>
          );
        })}
      </div>

      {!finished ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* 3D Preview of Current Mosque Component */}
          <div className="lg:col-span-5 relative h-[300px] sm:h-[340px] rounded-2xl border-2 border-[#D4A12A] bg-gradient-to-b from-[#CBE9FA] to-[#F5EFE2] overflow-hidden">
            <GeometryExplorer3D
              shape={stage.shape}
              radiusParam={stage.radius}
              heightParam={stage.height}
              explodeAmount={0}
              showNet={false}
              showCrossSection={false}
              showDimensions
            />
            <div className="falakuna-btn-emerald absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold text-[#FFE066] pointer-events-none">
              {stage.partName}
            </div>
          </div>

          {/* Interactive Challenge Panel */}
          <div className="lg:col-span-7 rounded-2xl border-2 border-[#085A3F]/25 bg-[#FFFDF7] p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#085A3F]">{stage.pos}</span>
                <span className="text-[#9A6B06]">Kombo: {streak}x</span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-[#043927] leading-snug">
                {stage.question}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {stage.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(feedback?.ok)}
                    onClick={() => handlePick(idx)}
                    className={`p-3 text-left rounded-xl border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      feedback?.ok && idx === stage.correctIdx
                        ? 'bg-[#085A3F] text-[#FFE066] border-[#F2C94C]'
                        : 'bg-white border-[#CBD5E1] text-[#043927] hover:border-[#085A3F] hover:bg-[#EAF8F1]'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}. {opt}
                  </button>
                ))}
              </div>
            </div>

            {feedback && (
              <div className="space-y-3">
                <div
                  className={`p-3 rounded-xl border text-xs font-bold ${
                    feedback.ok
                      ? 'bg-[#EAF8F1] border-[#0D9468] text-[#085A3F]'
                      : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  }`}
                >
                  {feedback.text}
                </div>
                {feedback.ok && (
                  <button
                    type="button"
                    onClick={handleNextPos}
                    className="falakuna-ribbon-gold w-full py-2.5 rounded-full text-sm font-bold text-[#043927] cursor-pointer"
                  >
                    {stageIdx + 1 < BUILD_STAGES.length
                      ? `Pasang & Lanjut ke Pos ${stageIdx + 2} →`
                      : 'Selesaikan Pembangunan Masjid! ✓'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-[#EAF8F1] border-2 border-[#0D9468] text-center space-y-3">
          <Trophy className="w-12 h-12 text-[#D4A12A] mx-auto" />
          <h3 className="text-2xl font-bold text-[#043927]">
            {builtCount === BUILD_STAGES.length
              ? 'MasyaAllah! Kompleks Masjid Falakuna Berhasil Dirakit!'
              : 'Permainan Rakit Masjid Selesai!'}
          </h3>
          <p className="text-sm font-bold text-[#085A3F]">
            Skor Akhir: {score} Poin · Pos Terpasang: {builtCount}/{BUILD_STAGES.length}
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="falakuna-btn-emerald inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold text-white cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#FFE066]" />
            <span>Mainkan Rakit Masjid Lagi</span>
          </button>
        </div>
      )}
    </div>
  );
};

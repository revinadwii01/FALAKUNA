import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Eye,
  Gamepad2,
  HelpCircle,
  Landmark,
  Layers,
  Maximize2,
  RotateCcw,
  Search,
  Star,
  Trophy,
} from 'lucide-react';
import { GeometryExplorer3D } from '../three/GeometryExplorer3D';
import { GUIDE_ASSETS } from '../data/islamicContent';
import { SHAPE_SPECS } from '../data/mathContent';
import { useProgress } from '../context/ProgressContext';
import { AppLocationId, MeetingNumber, ShapeType, SolidPartId } from '../types/falakuna';
import { audioEngine } from '../utils/audioEngine';

interface UnifiedMaterialStageProps {
  shape: ShapeType;
  onSelectShape: (shape: ShapeType) => void;
  onNavigate: (
    loc: AppLocationId,
    options?: { shape?: ShapeType; meeting?: MeetingNumber; missionId?: string }
  ) => void;
}

const SHAPE_ORDER: ShapeType[] = ['tabung', 'setengah_bola', 'kerucut', 'gabungan'];

const SHAPE_META: Record<
  ShapeType,
  {
    meeting: MeetingNumber;
    title: string;
    shortName: string;
    objectBadge: string;
    missionId: string;
    guide: 'rayyan' | 'nadia';
    greeting: string;
    summary: string;
    legend: { symbol: string; label: string; color: string }[];
  }
> = {
  tabung: {
    meeting: 1,
    title: 'Pertemuan 1: Tabung',
    shortName: 'Tabung',
    objectBadge: 'Beduk Masjid (Tabung)',
    missionId: 'misi-1',
    guide: 'rayyan',
    greeting:
      'Assalamu’alaikum, teman-teman! Hari ini kita akan menjelajahi keajaiban Tabung melalui Beduk Masjid. Siap memulai?',
    summary:
      'Tabung adalah bangun ruang yang memiliki dua sisi lingkaran kongruen (alas & tutup) dan satu selimut lengkung.',
    legend: [
      { symbol: 'r', label: 'jari-jari lingkaran', color: '#EF4444' },
      { symbol: 't', label: 'tinggi tabung', color: '#FACC15' },
      { symbol: 'L', label: 'luas permukaan', color: '#38BDF8' },
      { symbol: 'V', label: 'volume tabung', color: '#A3E635' },
    ],
  },
  setengah_bola: {
    meeting: 2,
    title: 'Pertemuan 2: Setengah Bola',
    shortName: 'Bola & ½ Bola',
    objectBadge: 'Kubah Masjid (Setengah Bola)',
    missionId: 'misi-2',
    guide: 'nadia',
    greeting:
      'Assalamu’alaikum! Kali ini kita mengamati Kubah Masjid berbentuk Setengah Bola dan membandingkannya dengan Bola penuh.',
    summary:
      'Setengah bola berongga memiliki 1 permukaan lengkung (2πr²), sedangkan setengah bola pejal ditambah 1 penampang lingkaran (3πr²).',
    legend: [
      { symbol: 'r', label: 'jari-jari kubah', color: '#EF4444' },
      { symbol: 'd', label: 'diameter (2 × r)', color: '#FACC15' },
      { symbol: 'L', label: 'luas 2πr² (berongga)', color: '#38BDF8' },
      { symbol: 'V', label: 'volume ⅔πr³', color: '#A3E635' },
    ],
  },
  kerucut: {
    meeting: 2,
    title: 'Pertemuan 2: Kerucut',
    shortName: 'Kerucut',
    objectBadge: 'Tudung Saji & Atap Menara (Kerucut)',
    missionId: 'misi-4',
    guide: 'nadia',
    greeting:
      'Hebat sudah sampai di materi Kerucut! Amati hubungan jari-jari (r), tinggi (t), dan garis pelukis (s) secara 3D.',
    summary:
      'Kerucut tersusun atas satu alas lingkaran, satu selimut lengkung, dan satu titik puncak yang membentuk segitiga siku-siku r-t-s.',
    legend: [
      { symbol: 'r', label: 'jari-jari alas', color: '#EF4444' },
      { symbol: 't', label: 'tinggi tegak', color: '#FACC15' },
      { symbol: 's', label: 'garis pelukis √(r²+t²)', color: '#38BDF8' },
      { symbol: 'V', label: 'volume ⅓πr²t', color: '#A3E635' },
    ],
  },
  gabungan: {
    meeting: 3,
    title: 'Pertemuan 3: Gabungan Bangun Ruang',
    shortName: 'Gabungan',
    objectBadge: 'Menara & Kubah Masjid (Gabungan)',
    missionId: 'misi-3',
    guide: 'rayyan',
    greeting:
      'MasyaAllah, kamu sudah di Pertemuan 3! Mari amati gabungan tabung, kubah setengah bola, dan kerucut pada arsitektur masjid.',
    summary:
      'Bangun ruang gabungan memadukan dua atau lebih bangun. Bidang yang saling berimpit di dalam tidak dihitung pada luas luar.',
    legend: [
      { symbol: 'r', label: 'jari-jari bersama', color: '#EF4444' },
      { symbol: 't', label: 'tinggi menara tabung', color: '#FACC15' },
      { symbol: 'L', label: 'luas tanpa bidang impit', color: '#38BDF8' },
      { symbol: 'V', label: 'total V₁ + V₂', color: '#A3E635' },
    ],
  },
};

export const UnifiedMaterialStage: React.FC<UnifiedMaterialStageProps> = ({
  shape,
  onSelectShape,
  onNavigate,
}) => {
  const {
    state,
    teacherConfig,
    effectiveMissions,
    isShapeUnlocked,
    markShapeExplored,
    markShapeStage,
    saveMissionStepProgress,
    completeMission,
    recordGameScore,
  } = useProgress();

  const meta = SHAPE_META[shape];
  const spec = SHAPE_SPECS[shape];
  const mission =
    effectiveMissions.find((m) => m.id === meta.missionId) || effectiveMissions[0];
  const guideInfo = GUIDE_ASSETS[meta.guide];

  // 3D Lab Controls
  const [radius, setRadius] = useState(shape === 'tabung' ? 35 : 7);
  const [height, setHeight] = useState(
    shape === 'tabung' ? 100 : shape === 'kerucut' ? 24 : 10
  );
  const [showNet, setShowNet] = useState(false);
  const [showCross, setShowCross] = useState(false);
  const [explode, setExplode] = useState(0);
  const [compareSphere, setCompareSphere] = useState(false);
  const [resetCam, setResetCam] = useState(0);
  const [highlightedPart, setHighlightedPart] = useState<SolidPartId | null>(null);
  const [clickedPartLabel, setClickedPartLabel] = useState<string | null>(null);

  // Mission Step State (synced with saved progress)
  const savedProg = state.missionProgress[mission.id];
  const [stepIdx, setStepIdx] = useState<number>(() =>
    savedProg ? Math.min(savedProg.stepIdx, mission.steps.length - 1) : 0
  );
  const [completedStepIds, setCompletedStepIds] = useState<string[]>(
    () => savedProg?.completedStepIds || []
  );
  const [selectedChoice, setSelectedChoice] = useState('');
  const [numericValue, setNumericValue] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const [viewMode, setViewMode] = useState<'explore' | 'minigame' | 'formulas'>('explore');

  // Mini-Game: 3D Calibration Target State
  const [miniLevel, setMiniLevel] = useState(0);
  const [miniScore, setMiniScore] = useState(0);
  const [miniMsg, setMiniMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    markShapeExplored(shape);
    setViewMode('explore');
    setMiniLevel(0);
    setMiniScore(0);
    setMiniMsg(null);
    setShowNet(false);
    setShowCross(false);
    setExplode(0);
    setCompareSphere(false);
    setHighlightedPart(null);
    setClickedPartLabel(null);
    setRadius(shape === 'tabung' ? 35 : 7);
    setHeight(shape === 'tabung' ? 100 : shape === 'kerucut' ? 24 : 10);

    const prog = state.missionProgress[mission.id];
    setStepIdx(prog ? Math.min(prog.stepIdx, mission.steps.length - 1) : 0);
    setCompletedStepIds(prog?.completedStepIds || []);
    setSelectedChoice('');
    setNumericValue('');
    setShowHint(false);
    setFeedback(null);
    setResetCam((c) => c + 1);
  }, [shape]);

  const stageState = state.shapeStages[shape];
  const missionDone = Boolean(state.completedMissions[mission.id]);
  const step = mission.steps[stepIdx] || mission.steps[0];

  const markEksplorasi = () => {
    if (!stageState.eksplorasi) {
      markShapeStage(shape, 'eksplorasi');
    }
  };

  const handlePartClick3D = (partId: SolidPartId, label: string) => {
    setHighlightedPart(partId);
    setClickedPartLabel(label);

    if (!missionDone && step.type === 'inspect_3d') {
      const isAlasOrTutupMatch =
        mission.id === 'misi-1' &&
        step.targetPartId === 'tutup' &&
        (partId === 'alas' || partId === 'tutup');

      if (partId === step.targetPartId || isAlasOrTutupMatch) {
        audioEngine.playSuccess();
        const nextIds = completedStepIds.includes(step.id)
          ? completedStepIds
          : [...completedStepIds, step.id];
        setCompletedStepIds(nextIds);
        saveMissionStepProgress(mission.id, stepIdx, nextIds);
        setFeedback({ ok: true, text: step.explanationCorrect });
      } else {
        audioEngine.playError();
        setFeedback({ ok: false, text: step.explanationWrong });
      }
    }
  };

  const handleCheckAnswer = () => {
    if (step.type === 'choice') {
      if (!selectedChoice) return;
      if (selectedChoice === step.correctAnswer) {
        audioEngine.playSuccess();
        const nextIds = completedStepIds.includes(step.id)
          ? completedStepIds
          : [...completedStepIds, step.id];
        setCompletedStepIds(nextIds);
        saveMissionStepProgress(mission.id, stepIdx, nextIds);
        setFeedback({ ok: true, text: step.explanationCorrect });
      } else {
        audioEngine.playError();
        setFeedback({ ok: false, text: step.explanationWrong });
      }
    } else if (step.type === 'numeric_input') {
      const cleaned = parseFloat(numericValue.replace(',', '.'));
      const target = parseFloat(step.correctAnswer);
      const tol = step.tolerance ?? 1;
      if (!Number.isNaN(cleaned) && Math.abs(cleaned - target) <= tol) {
        audioEngine.playSuccess();
        const nextIds = completedStepIds.includes(step.id)
          ? completedStepIds
          : [...completedStepIds, step.id];
        setCompletedStepIds(nextIds);
        saveMissionStepProgress(mission.id, stepIdx, nextIds);
        setFeedback({ ok: true, text: step.explanationCorrect });
      } else {
        audioEngine.playError();
        setFeedback({ ok: false, text: step.explanationWrong });
      }
    }
  };

  const handleAdvanceStep = () => {
    audioEngine.playClick();
    if (stepIdx + 1 < mission.steps.length) {
      const nextIdx = stepIdx + 1;
      setStepIdx(nextIdx);
      saveMissionStepProgress(mission.id, nextIdx, completedStepIds);
      setSelectedChoice('');
      setNumericValue('');
      setShowHint(false);
      setFeedback(null);
    } else {
      completeMission(mission.id, mission.points, mission.badgeId);
      audioEngine.speak(
        `MasyaAllah, ${state.student.name}! Tantangan ${meta.shortName} selesai dan kamu meraih lencana ${mission.badgeTitle}!`
      );
    }
  };

  const curShapeIdx = SHAPE_ORDER.indexOf(shape);
  const prevShape = curShapeIdx > 0 ? SHAPE_ORDER[curShapeIdx - 1] : null;
  const nextShape =
    curShapeIdx < SHAPE_ORDER.length - 1 ? SHAPE_ORDER[curShapeIdx + 1] : null;
  const canGoNext =
    (!teacherConfig.strictSequence || missionDone) &&
    (nextShape !== null ? isShapeUnlocked(nextShape) : missionDone);

  const handleGoNextMaterial = () => {
    audioEngine.playClick();
    if (!stageState.refleksi) {
      markShapeStage(shape, 'refleksi');
    }
    if (nextShape && isShapeUnlocked(nextShape)) {
      onSelectShape(nextShape);
    } else if (!nextShape && missionDone) {
      onNavigate('musyawarah', { meeting: 3 });
    }
  };

  const stepItems = useMemo(
    () => [
      { id: '1', label: '1. Mengenal', done: stageState.mengenal },
      { id: '2', label: '2. Eksplorasi', done: stageState.eksplorasi },
      { id: '3', label: '3. Tantangan', done: missionDone || stageState.tantangan },
      { id: '4', label: '4. Refleksi', done: stageState.refleksi },
    ],
    [stageState, missionDone]
  );

  // Live Calibration Mini-Game Targets per Shape
  const miniGameTargets = useMemo(() => {
    const pi = radius % 7 === 0 ? 22 / 7 : 3.14;
    if (shape === 'tabung') {
      const curSelimut = Math.round(2 * pi * radius * height);
      const curVol = Math.round(pi * radius * radius * height);
      return [
        {
          title: 'Level 1 · Kalibrasi Selimut Beduk',
          goal: 'Geser ukuran r dan t hingga Luas Selimut Tabung mendekati 440 cm² (π = 22/7)!',
          metricLabel: 'Luas Selimut Saat Ini',
          currentVal: curSelimut,
          unit: 'cm²',
          targetVal: 440,
          tolerance: 25,
          hint: 'Coba r = 7 cm dan t = 10 cm → 2 × (22/7) × 7 × 10 = 440 cm².',
        },
        {
          title: 'Level 2 · Target Volume Beduk',
          goal: 'Atur ukuran Beduk 3D hingga Volumenya mendekati 1.540 cm³!',
          metricLabel: 'Volume Tabung Saat Ini',
          currentVal: curVol,
          unit: 'cm³',
          targetVal: 1540,
          tolerance: 60,
          hint: 'Coba r = 7 cm dan t = 10 cm → (22/7) × 7² × 10 = 1.540 cm³.',
        },
      ];
    }
    if (shape === 'setengah_bola') {
      const curKubah = Math.round(2 * pi * radius * radius);
      const curBola = Math.round(4 * pi * radius * radius);
      return [
        {
          title: 'Level 1 · Kalibrasi Mozaik Kubah',
          goal: 'Atur jari-jari Kubah 3D hingga Luas Kulit ½ Bola = 308 m²!',
          metricLabel: 'Luas ½ Bola Berongga',
          currentVal: curKubah,
          unit: 'm²',
          targetVal: 308,
          tolerance: 15,
          hint: 'Coba r = 7 m → 2 × (22/7) × 7 × 7 = 308 m².',
        },
        {
          title: 'Level 2 · Skala Kubah Besar',
          goal: 'Perbesar jari-jari Kubah hingga Luas Bola Penuh pembanding mendekati 2.464 m²!',
          metricLabel: 'Luas Bola Penuh (4πr²)',
          currentVal: curBola,
          unit: 'm²',
          targetVal: 2464,
          tolerance: 80,
          hint: 'Coba r = 14 m → 4 × (22/7) × 14² = 2.464 m².',
        },
      ];
    }
    if (shape === 'kerucut') {
      const s = Math.sqrt(radius * radius + height * height);
      const curVol = Math.round((1 / 3) * pi * radius * radius * height);
      return [
        {
          title: 'Level 1 · Triple Pythagoras Kerucut',
          goal: 'Atur r dan t kerucut sehingga Garis Pelukis s tepat 25 cm!',
          metricLabel: 'Garis Pelukis (s) Saat Ini',
          currentVal: Number(s.toFixed(1)),
          unit: 'cm',
          targetVal: 25,
          tolerance: 0.6,
          hint: 'Gunakan Triple Pythagoras 7 - 24 - 25 (r = 7 cm, t = 24 cm).',
        },
        {
          title: 'Level 2 · Target Volume Kerucut',
          goal: 'Atur r dan t hingga Volume Kerucut mendekati 1.232 cm³!',
          metricLabel: 'Volume Kerucut Saat Ini',
          currentVal: curVol,
          unit: 'cm³',
          targetVal: 1232,
          tolerance: 45,
          hint: 'Coba r = 7 cm dan t = 24 cm → ⅓ × (22/7) × 7² × 24 = 1.232 cm³.',
        },
      ];
    }
    const curOuter = Math.round(2 * pi * radius * height + 2 * pi * radius * radius);
    const curTotalV = Math.round(
      pi * radius * radius * height + (2 / 3) * pi * radius * radius * radius
    );
    return [
      {
        title: 'Level 1 · Kalibrasi Luas Cat Luar Menara',
        goal: 'Atur r dan t menara hingga Luas Luar (2πrt + 2πr²) mendekati 748 m²!',
        metricLabel: 'Luas Luar Gabungan',
        currentVal: curOuter,
        unit: 'm²',
        targetVal: 748,
        tolerance: 30,
        hint: 'Coba r = 7 m dan t = 10 m → 440 + 308 = 748 m².',
      },
      {
        title: 'Level 2 · Kapasitas Ruang Menara & Kubah',
        goal: 'Atur ukuran hingga Total Volume Gabungan mendekati 2.259 m³!',
        metricLabel: 'Volume Gabungan Total',
        currentVal: curTotalV,
        unit: 'm³',
        targetVal: 2259,
        tolerance: 80,
        hint: 'Coba r = 7 m dan t = 10 m → V_tabung (1.540) + V_½bola (718,6) ≈ 2.259 m³.',
      },
    ];
  }, [shape, radius, height]);

  const activeMiniTask = miniGameTargets[miniLevel % miniGameTargets.length];

  const handleCheckMiniCalibration = () => {
    const diff = Math.abs(activeMiniTask.currentVal - activeMiniTask.targetVal);
    if (diff <= activeMiniTask.tolerance) {
      audioEngine.playSuccess();
      const nextScore = miniScore + 50;
      setMiniScore(nextScore);
      recordGameScore(`mini_${shape}`, nextScore);
      markEksplorasi();
      setMiniMsg({
        ok: true,
        text: `Tepat sasaran! (${activeMiniTask.currentVal} ${activeMiniTask.unit}) · +50 Poin Game!`,
      });
    } else {
      audioEngine.playError();
      setMiniMsg({
        ok: false,
        text: `Saat ini ${activeMiniTask.currentVal} ${activeMiniTask.unit}, target ${activeMiniTask.targetVal} ${activeMiniTask.unit}. Petunjuk: ${activeMiniTask.hint}`,
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* TOP ORNATE BANNER + MODE SWITCHER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="falakuna-btn-emerald rounded-2xl px-6 py-2.5 shadow-md text-center lg:text-left">
          <h1 className="text-lg sm:text-xl font-bold text-[#FFE066]">
            Bangun Ruang Sisi Lengkung — {meta.title}
          </h1>
          <p className="text-xs font-bold text-white/95">{meta.objectBadge}</p>
        </div>

        {/* Interactive Mode Switcher + Quick Fun Links */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 bg-white border-2 border-[#D4A12A] rounded-full shadow-sm">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setViewMode('explore');
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                viewMode === 'explore'
                  ? 'falakuna-btn-emerald text-[#FFE066]'
                  : 'text-[#043927] hover:bg-[#EAF8F1]'
              }`}
            >
              Jelajah & Misi
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setViewMode('minigame');
              }}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                viewMode === 'minigame'
                  ? 'falakuna-ribbon-gold text-[#043927]'
                  : 'text-[#043927] hover:bg-[#FFF8E7]'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Mini-Game 3D</span>
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setViewMode('formulas');
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                viewMode === 'formulas'
                  ? 'falakuna-btn-emerald text-[#FFE066]'
                  : 'text-[#043927] hover:bg-[#EAF8F1]'
              }`}
            >
              Rumus & Contoh
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('gerbang')}
            className="falakuna-ribbon-gold inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold text-[#043927] cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>6 Game Arena</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('peta')}
            className="falakuna-btn-emerald inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold text-white cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-[#FFE066]" />
            <span>Peta 3D</span>
          </button>
        </div>
      </div>

      {viewMode === 'minigame' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-6 relative rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-b from-[#CBE9FA] to-[#F5EFE2] overflow-hidden min-h-[340px] shadow-md">
            <GeometryExplorer3D
              shape={shape}
              radiusParam={radius}
              heightParam={height}
              explodeAmount={explode}
              showNet={showNet}
              showCrossSection={showCross}
              showDimensions
              compareFullSphere={compareSphere}
              resetCameraNonce={resetCam}
            />
            <div className="falakuna-btn-emerald absolute top-3 left-3 px-3.5 py-1 rounded-full text-xs font-bold text-[#FFE066] pointer-events-none">
              Mode Game Kalibrasi 3D · Skor: {miniScore}
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border-2 border-[#D4A12A] bg-white p-5 flex flex-col justify-between space-y-4 shadow-md">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-[#085A3F] text-[#FFE066] text-xs font-bold">
                  {activeMiniTask.title}
                </span>
                <span className="text-xs font-bold text-[#9A6B06]">
                  Level {(miniLevel % miniGameTargets.length) + 1}/{miniGameTargets.length}
                </span>
              </div>

              <h2 className="text-base sm:text-lg font-bold text-[#043927]">
                {activeMiniTask.goal}
              </h2>

              <div className="p-3.5 rounded-xl bg-[#EAF8F1] border border-[#0D9468] flex items-center justify-between">
                <span className="text-xs font-bold text-[#085A3F]">{activeMiniTask.metricLabel}:</span>
                <span className="text-xl font-bold text-[#043927] tabular-nums">
                  {activeMiniTask.currentVal.toLocaleString('id-ID')} {activeMiniTask.unit}
                </span>
              </div>

              <div className="space-y-2.5 pt-1">
                <div>
                  <div className="flex justify-between text-xs font-bold text-[#043927] mb-1">
                    <span>Ubah Jari-jari (r)</span>
                    <span className="text-[#085A3F]">
                      {radius} {shape === 'tabung' || shape === 'kerucut' ? 'cm' : 'm'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={shape === 'tabung' ? 42 : 14}
                    value={radius}
                    onChange={(e) => {
                      setRadius(Number(e.target.value));
                      setMiniMsg(null);
                    }}
                    className="w-full accent-[#085A3F] cursor-pointer"
                  />
                </div>

                {shape !== 'setengah_bola' && (
                  <div>
                    <div className="flex justify-between text-xs font-bold text-[#043927] mb-1">
                      <span>Ubah Tinggi (t)</span>
                      <span className="text-[#085A3F]">
                        {height} {shape === 'tabung' || shape === 'kerucut' ? 'cm' : 'm'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={shape === 'tabung' ? 100 : 30}
                      value={height}
                      onChange={(e) => {
                        setHeight(Number(e.target.value));
                        setMiniMsg(null);
                      }}
                      className="w-full accent-[#085A3F] cursor-pointer"
                    />
                  </div>
                )}
              </div>

              {miniMsg && (
                <div
                  className={`p-3 rounded-xl border text-xs font-bold ${
                    miniMsg.ok
                      ? 'bg-[#EAF8F1] border-[#0D9468] text-[#085A3F]'
                      : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  }`}
                >
                  {miniMsg.text}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCheckMiniCalibration}
                className="falakuna-btn-emerald flex-1 py-2.5 px-4 rounded-full text-xs sm:text-sm font-bold text-white cursor-pointer"
              >
                ✓ Kunci Ukuran 3D!
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setMiniLevel((l) => l + 1);
                  setMiniMsg(null);
                }}
                className="falakuna-ribbon-gold py-2.5 px-4 rounded-full text-xs sm:text-sm font-bold text-[#043927] cursor-pointer"
              >
                Level Berikutnya →
              </button>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'formulas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 rounded-2xl border-2 border-[#D4A12A] bg-white p-5 space-y-3 shadow-sm">
            <h2 className="text-lg font-bold text-[#043927]">Unsur-Unsur {meta.shortName}</h2>
            <div className="space-y-2.5">
              {spec.parts.map((part) => (
                <div
                  key={part.name}
                  className="p-3 rounded-xl bg-[#F4F8FA] border border-[#CBD5E1]"
                >
                  <p className="text-sm font-bold text-[#085A3F]">{part.name}</p>
                  <p className="text-xs text-[#2B4C40] mt-0.5 leading-relaxed">
                    {part.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border-2 border-[#D4A12A] bg-white p-5 space-y-4 shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-[#043927] mb-2.5">Semua Rumus Inti</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {spec.formulas.map((f) => (
                  <div key={f.label} className="p-3 rounded-xl bg-[#043927] text-white">
                    <p className="text-xs font-bold text-[#FFE066]">{f.label}</p>
                    <p className="text-base font-bold mt-0.5">{f.expr}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FFFDF7] border border-[#D4A12A] space-y-2">
              <p className="text-sm font-bold text-[#043927]">{spec.exampleTitle}</p>
              <p className="text-xs font-semibold text-[#085A3F] bg-[#EAF8F1] px-3 py-2 rounded-lg">
                {spec.exampleGiven}
              </p>
              <ol className="list-decimal list-inside space-y-1 text-xs text-[#0A261C]">
                {spec.exampleSteps.map((st, idx) => (
                  <li key={idx}>{st}</li>
                ))}
              </ol>
              <p className="text-xs font-bold text-[#043927] bg-[#FFE484] px-3 py-2 rounded-lg">
                {spec.exampleAnswer}
              </p>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'explore' && (
        <>

      {/* MIDDLE 3-COLUMN STAGE: Guide Bubble + 3D Object Viewport + Mengenal Legend Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Guide Avatar & Crisp Speech Bubble */}
        <div className="lg:col-span-3 flex flex-col justify-between gap-3">
          <div className="falakuna-dialogue-box rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full border-2 border-[#D4A12A] overflow-hidden shrink-0 bg-[#E6F4EE]">
                <img
                  src={guideInfo.avatar}
                  alt={guideInfo.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#085A3F] text-[#FFE066] text-xs font-bold">
                  {guideInfo.name}
                </span>
                <p className="text-[11px] font-bold text-[#2B4C40] mt-0.5">{guideInfo.role}</p>
              </div>
            </div>
            <p className="text-xs sm:text-sm font-bold text-[#0A261C] leading-snug">
              {meta.greeting}
            </p>
          </div>

          <div className="bg-white border-2 border-[#085A3F]/25 rounded-2xl p-3.5 text-xs text-[#0A261C] space-y-1">
            <p className="font-bold text-[#085A3F]">Contoh Nyata di Masjid:</p>
            <p className="font-semibold">{spec.exampleTitle}</p>
            <p className="text-[#2B4C40]">{spec.exampleGiven}</p>
          </div>
        </div>

        {/* Center: Live 3D Stage */}
        <div className="lg:col-span-6 relative rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-b from-[#CBE9FA] to-[#F5EFE2] overflow-hidden min-h-[340px] sm:min-h-[380px] shadow-md">
          <GeometryExplorer3D
            shape={shape}
            radiusParam={radius}
            heightParam={height}
            explodeAmount={explode}
            showNet={showNet}
            showCrossSection={showCross}
            showDimensions
            compareFullSphere={compareSphere}
            highlightedPart={highlightedPart}
            resetCameraNonce={resetCam}
            onPartClick={handlePartClick3D}
          />

          {/* Top Badge */}
          <div className="falakuna-btn-emerald absolute top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full pointer-events-none whitespace-nowrap">
            <span className="text-xs font-bold text-[#FFE066]">{meta.objectBadge}</span>
          </div>

          {/* Left/Right Navigation Arrows on 3D Stage */}
          {prevShape && (
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onSelectShape(prevShape);
              }}
              className="falakuna-btn-emerald absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[#FFE066] cursor-pointer"
              title={`Sebelumnya: ${SHAPE_META[prevShape].shortName}`}
              aria-label={`Materi sebelumnya: ${SHAPE_META[prevShape].shortName}`}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          {nextShape && isShapeUnlocked(nextShape) && (
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onSelectShape(nextShape);
              }}
              className="falakuna-btn-emerald absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[#FFE066] cursor-pointer"
              title={`Berikutnya: ${SHAPE_META[nextShape].shortName}`}
              aria-label={`Materi berikutnya: ${SHAPE_META[nextShape].shortName}`}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {/* Clicked Part Indicator */}
          {clickedPartLabel && (
            <div className="absolute top-14 left-3 bg-[#043927]/95 border border-[#F2C94C] text-white px-3 py-1 rounded-lg text-xs font-bold pointer-events-none">
              Bagian: <span className="text-[#FFE066]">{clickedPartLabel}</span>
            </div>
          )}

          {/* Bottom 3D Controls Bar */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-wrap items-center justify-center gap-1.5 w-[94%]">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setResetCam((c) => c + 1);
              }}
              className="falakuna-btn-emerald inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#FFE066]" />
              <span>Putar / Reset</span>
            </button>

            {(shape === 'tabung' || shape === 'kerucut') && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setShowNet((v) => !v);
                  markEksplorasi();
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer border-2 ${
                  showNet
                    ? 'bg-[#FFE066] text-[#043927] border-[#9A6B06]'
                    : 'falakuna-btn-emerald text-white'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>{showNet ? 'Tutup Jaring-Jaring' : 'Lihat Jaring-Jaring'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setShowCross((v) => !v);
                markEksplorasi();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer border-2 ${
                showCross
                  ? 'bg-[#FFE066] text-[#043927] border-[#9A6B06]'
                  : 'falakuna-btn-emerald text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Penampang</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setExplode((v) => (v > 0 ? 0 : 0.8));
                setShowNet(false);
                markEksplorasi();
              }}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer border-2 ${
                explode > 0
                  ? 'bg-[#FFE066] text-[#043927] border-[#9A6B06]'
                  : 'falakuna-btn-emerald text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{explode > 0 ? 'Satukan' : 'Pisahkan'}</span>
            </button>

            {shape === 'setengah_bola' && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setCompareSphere((v) => !v);
                  markEksplorasi();
                }}
                className="falakuna-ribbon-gold px-3 py-1.5 rounded-full text-xs font-bold text-[#043927] cursor-pointer"
              >
                {compareSphere ? '½ Bola Saja' : 'Banding Bola Penuh'}
              </button>
            )}
          </div>
        </div>

        {/* Right: Ornate "Mengenal [Bangun]" Panel */}
        <div className="lg:col-span-3 rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-b from-[#0A6245] to-[#043927] text-white p-4 flex flex-col justify-between space-y-3 shadow-md">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-[#FFE066]">Mengenal {meta.shortName}</h2>
            <p className="text-xs text-white/95 leading-relaxed">{meta.summary}</p>
          </div>

          {/* Crisp SVG Diagram of the Solid */}
          <div className="bg-[#043927]/70 border border-[#F2C94C]/40 rounded-xl p-3 flex items-center justify-center">
            {shape === 'tabung' && (
              <svg viewBox="0 0 140 110" className="w-28 h-24" aria-hidden="true">
                <ellipse cx="62" cy="22" rx="34" ry="11" fill="#38BDF8" fillOpacity="0.4" stroke="#7DD3FC" strokeWidth="2" />
                <path d="M28 22 L28 84 A34 11 0 0 0 96 84 L96 22" fill="#0EA5E9" fillOpacity="0.3" stroke="#7DD3FC" strokeWidth="2" />
                <line x1="62" y1="22" x2="96" y2="22" stroke="#EF4444" strokeWidth="2.5" />
                <text x="76" y="18" fill="#FCA5A5" fontSize="11" fontWeight="bold">r</text>
                <line x1="108" y1="22" x2="108" y2="84" stroke="#FACC15" strokeWidth="2" />
                <text x="114" y="56" fill="#FACC15" fontSize="12" fontWeight="bold">t</text>
              </svg>
            )}
            {shape === 'setengah_bola' && (
              <svg viewBox="0 0 140 100" className="w-28 h-22" aria-hidden="true">
                <path d="M24 72 A46 46 0 0 1 116 72 Z" fill="#10B981" fillOpacity="0.45" stroke="#6EE7B7" strokeWidth="2" />
                <ellipse cx="70" cy="72" rx="46" ry="13" fill="#34D399" fillOpacity="0.35" stroke="#FACC15" strokeWidth="2" />
                <line x1="70" y1="72" x2="116" y2="72" stroke="#EF4444" strokeWidth="2.5" />
                <text x="90" y="67" fill="#FCA5A5" fontSize="11" fontWeight="bold">r</text>
              </svg>
            )}
            {shape === 'kerucut' && (
              <svg viewBox="0 0 140 110" className="w-28 h-24" aria-hidden="true">
                <polygon points="70,14 28,86 112,86" fill="#F59E0B" fillOpacity="0.35" stroke="#FCD34D" strokeWidth="2" />
                <ellipse cx="70" cy="86" rx="42" ry="11" fill="#F59E0B" fillOpacity="0.3" stroke="#FCD34D" strokeWidth="2" />
                <line x1="70" y1="14" x2="70" y2="86" stroke="#FACC15" strokeWidth="2" strokeDasharray="3 3" />
                <line x1="70" y1="86" x2="112" y2="86" stroke="#EF4444" strokeWidth="2.5" />
                <text x="61" y="54" fill="#FACC15" fontSize="11" fontWeight="bold">t</text>
                <text x="89" y="81" fill="#FCA5A5" fontSize="11" fontWeight="bold">r</text>
                <text x="97" y="49" fill="#7DD3FC" fontSize="11" fontWeight="bold">s</text>
              </svg>
            )}
            {shape === 'gabungan' && (
              <svg viewBox="0 0 140 110" className="w-28 h-24" aria-hidden="true">
                <path d="M40 46 A30 30 0 0 1 100 46 Z" fill="#10B981" fillOpacity="0.45" stroke="#6EE7B7" strokeWidth="2" />
                <rect x="40" y="46" width="60" height="44" fill="#38BDF8" fillOpacity="0.3" stroke="#7DD3FC" strokeWidth="2" />
                <ellipse cx="70" cy="90" rx="30" ry="8" fill="none" stroke="#7DD3FC" strokeWidth="2" />
              </svg>
            )}
          </div>

          <div className="space-y-1.5 text-xs">
            <p className="font-bold text-[#FFE066]">Keterangan:</p>
            {meta.legend.map((item) => (
              <div key={item.symbol} className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-bold text-[#FFE066]">{item.symbol}</span>
                <span className="text-white/95">: {item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BOTTOM 4 STRUCTURED CARDS ROW (Matching Reference Image 2) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        {/* CARD 1: KONSEP PENTING */}
        <section className="rounded-2xl border-2 border-[#D4A12A] bg-white overflow-hidden flex flex-col shadow-sm">
          <div className="bg-gradient-to-r from-[#085A3F] to-[#043927] px-4 py-2.5 flex items-center gap-2 border-b border-[#F2C94C]">
            <BookOpen className="w-4 h-4 text-[#FFE066]" />
            <h2 className="text-sm font-bold text-white">Konsep Penting</h2>
          </div>
          <div className="p-4 flex-1 flex flex-col justify-center space-y-2.5 text-center">
            {spec.formulas.slice(0, 2).map((f) => (
              <div key={f.label} className="p-2.5 rounded-xl bg-[#F4F8FA] border border-[#CBD5E1]">
                <p className="text-xs font-bold text-[#085A3F]">{f.label}:</p>
                <p className="text-base sm:text-lg font-bold text-[#043927] mt-0.5">{f.expr}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CARD 2: EKSPLORASI INTERAKTIF */}
        <section className="rounded-2xl border-2 border-[#D4A12A] bg-white overflow-hidden flex flex-col shadow-sm">
          <div className="bg-gradient-to-r from-[#085A3F] to-[#043927] px-4 py-2.5 flex items-center gap-2 border-b border-[#F2C94C]">
            <Search className="w-4 h-4 text-[#FFE066]" />
            <h2 className="text-sm font-bold text-white">Eksplorasi Interaktif</h2>
          </div>
          <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between text-xs font-bold text-[#043927] mb-1">
                  <span>Jari-jari (r)</span>
                  <span className="text-[#085A3F]">
                    {radius} {shape === 'tabung' || shape === 'kerucut' ? 'cm' : 'm'}
                  </span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={shape === 'tabung' ? 42 : 14}
                  value={radius}
                  onChange={(e) => {
                    setRadius(Number(e.target.value));
                    markEksplorasi();
                  }}
                  className="w-full accent-[#085A3F] cursor-pointer"
                />
              </div>

              {shape !== 'setengah_bola' && (
                <div>
                  <div className="flex justify-between text-xs font-bold text-[#043927] mb-1">
                    <span>Tinggi (t)</span>
                    <span className="text-[#085A3F]">
                      {height} {shape === 'tabung' || shape === 'kerucut' ? 'cm' : 'm'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={6}
                    max={shape === 'tabung' ? 100 : 30}
                    value={height}
                    onChange={(e) => {
                      setHeight(Number(e.target.value));
                      markEksplorasi();
                    }}
                    className="w-full accent-[#085A3F] cursor-pointer"
                  />
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                if (shape === 'tabung' || shape === 'kerucut') {
                  setShowNet((v) => !v);
                } else {
                  setShowCross((v) => !v);
                }
                markEksplorasi();
              }}
              className="falakuna-btn-emerald w-full py-2 px-3 rounded-xl text-xs font-bold text-white cursor-pointer"
            >
              {shape === 'tabung' || shape === 'kerucut'
                ? showNet
                  ? 'Tutup Jaring-Jaring'
                  : 'Lihat Jaring-Jaring'
                : showCross
                  ? 'Tutup Penampang'
                  : 'Lihat Penampang'}
            </button>
          </div>
        </section>

        {/* CARD 3: AKTIVITASMU (Ordered Misi Steps) */}
        <section className="rounded-2xl border-2 border-[#D4A12A] bg-white overflow-hidden flex flex-col shadow-sm">
          <div className="bg-gradient-to-r from-[#085A3F] to-[#043927] px-4 py-2.5 flex items-center justify-between border-b border-[#F2C94C]">
            <span className="flex items-center gap-2 text-sm font-bold text-white">
              <Star className="w-4 h-4 text-[#FFE066] fill-[#FFE066]" />
              <span>Aktivitasmu</span>
            </span>
            <span className="text-[11px] font-bold text-[#FFE066]">
              {missionDone ? 'Tuntas!' : `Langkah ${stepIdx + 1}/${mission.steps.length}`}
            </span>
          </div>

          <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
            {!missionDone ? (
              <>
                <div className="flex items-start gap-2">
                  <HelpCircle className="w-4 h-4 text-[#EAB308] shrink-0 mt-0.5" />
                  <p className="text-xs font-bold text-[#0A261C] leading-snug">{step.prompt}</p>
                </div>

                {step.type === 'inspect_3d' && (
                  <p className="text-[11px] font-semibold text-[#085A3F] bg-[#EAF8F1] px-2.5 py-2 rounded-lg">
                    Klik langsung bagian objek pada layar 3D di atas!
                  </p>
                )}

                {step.type === 'choice' && step.options && (
                  <div className="space-y-1.5">
                    {step.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          audioEngine.playClick();
                          setSelectedChoice(opt.id);
                          setFeedback(null);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                          selectedChoice === opt.id
                            ? 'bg-[#085A3F] text-white border-[#043927]'
                            : 'bg-[#F4F8FA] text-[#0A261C] border-[#CBD5E1]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                {step.type === 'numeric_input' && (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={numericValue}
                      onChange={(e) => {
                        setNumericValue(e.target.value);
                        setFeedback(null);
                      }}
                      placeholder="Masukkan jawaban..."
                      className="flex-1 px-3 py-1.5 text-xs font-bold rounded-lg border-2 border-[#CBD5E1] bg-white text-[#043927] focus:outline-none focus:border-[#085A3F]"
                    />
                    {step.unit && (
                      <span className="px-2 py-1.5 text-xs font-bold rounded-lg bg-[#FFF8E7] border border-[#D4A12A] text-[#043927]">
                        {step.unit}
                      </span>
                    )}
                  </div>
                )}

                {feedback && (
                  <p
                    className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg ${
                      feedback.ok ? 'bg-[#EAF8F1] text-[#085A3F]' : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="text-[11px] font-bold text-[#9A6B06] underline cursor-pointer"
                  >
                    {showHint ? 'Tutup Hint' : 'Hint'}
                  </button>

                  {feedback?.ok ? (
                    <button
                      type="button"
                      onClick={handleAdvanceStep}
                      className="falakuna-ribbon-gold px-3.5 py-1.5 rounded-lg text-xs font-bold text-[#043927] cursor-pointer"
                    >
                      {stepIdx + 1 < mission.steps.length ? 'Lanjut →' : 'Selesai ✓'}
                    </button>
                  ) : (
                    step.type !== 'inspect_3d' && (
                      <button
                        type="button"
                        onClick={handleCheckAnswer}
                        className="px-3.5 py-1.5 rounded-lg bg-[#085A3F] text-white text-xs font-bold hover:bg-[#043927] cursor-pointer"
                      >
                        ✓ Periksa Jawaban
                      </button>
                    )
                  )}
                </div>

                {showHint && (
                  <p className="text-[11px] text-[#78350F] bg-[#FFFBEB] border border-[#FCD34D] rounded-lg px-2.5 py-1.5">
                    {step.hint}
                  </p>
                )}
              </>
            ) : (
              <div className="my-auto text-center space-y-2 py-2">
                <CheckCircle2 className="w-9 h-9 text-[#0D9468] mx-auto" />
                <p className="text-sm font-bold text-[#043927]">
                  Tantangan Tuntas! (+{mission.points} Poin)
                </p>
                <p className="text-xs font-semibold text-[#2B4C40]">
                  Lencana <strong>{mission.badgeTitle}</strong> telah diraih.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* CARD 4: NILAI ISLAM */}
        <section className="rounded-2xl border-2 border-[#D4A12A] bg-white overflow-hidden flex flex-col shadow-sm">
          <div className="bg-gradient-to-r from-[#085A3F] to-[#043927] px-4 py-2.5 flex items-center gap-2 border-b border-[#F2C94C]">
            <Landmark className="w-4 h-4 text-[#FFE066]" />
            <h2 className="text-sm font-bold text-white">Nilai Islam</h2>
          </div>
          <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5 text-center">
            <p className="text-xs font-semibold text-[#0A261C] leading-snug">
              {spec.islamicValue}
            </p>
            <div className="p-2.5 rounded-xl bg-[#FFFDF7] border border-[#D4A12A]/60 text-[11px] text-[#2B4C40]">
              &ldquo;{mission.islamicRef.translation}&rdquo;
              <p className="font-bold text-[#9A6B06] mt-0.5">({mission.islamicRef.source})</p>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSuccess();
                markShapeStage(shape, 'refleksi');
              }}
              className={`w-full py-1.5 px-3 rounded-xl text-xs font-bold cursor-pointer border ${
                stageState.refleksi
                  ? 'bg-[#EAF8F1] border-[#0D9468] text-[#085A3F]'
                  : 'bg-[#FFF8E7] border-[#D4A12A] text-[#043927] hover:bg-[#FFE484]'
              }`}
            >
              {stageState.refleksi ? '✓ Refleksi Dipahami' : 'Tandai Refleksi Dipahami'}
            </button>
          </div>
        </section>
      </div>
      </>
      )}

      {/* BOTTOM 4-STAGE STEPPER & NAVIGATION BAR (Matching Reference Image 2) */}
      <div className="falakuna-dialogue-box rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            if (prevShape) onSelectShape(prevShape);
            else onNavigate('pertemuan');
          }}
          className="falakuna-btn-emerald inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#FFE066]" />
          <span>{prevShape ? `Kembali: ${SHAPE_META[prevShape].shortName}` : 'Kembali'}</span>
        </button>

        {/* 4 Ordered Steps */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
          {stepItems.map((st, i) => (
            <div key={st.id} className="flex items-center gap-1.5">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                  st.done
                    ? 'bg-[#0D9468] border-[#043927] text-white'
                    : 'bg-white border-[#CBD5E1] text-[#2B4C40]'
                }`}
              >
                {st.done ? '✓' : i + 1}
              </div>
              <span
                className={`text-xs font-bold ${
                  st.done ? 'text-[#043927]' : 'text-[#2B4C40]'
                }`}
              >
                {st.label}
              </span>
            </div>
          ))}
        </div>

        {/* Next Ordered Step Button */}
        <button
          type="button"
          disabled={!canGoNext}
          onClick={handleGoNextMaterial}
          className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors ${
            canGoNext
              ? 'falakuna-ribbon-gold text-[#043927] cursor-pointer'
              : 'bg-[#E2E8F0] text-[#64748B] border border-[#CBD5E1] cursor-not-allowed'
          }`}
        >
          <span>
            {nextShape
              ? canGoNext
                ? `Lanjut ke ${SHAPE_META[nextShape].shortName}`
                : `Selesaikan Tantangan Dulu`
              : missionDone
                ? 'Lanjut ke Tantangan Kelompok'
                : 'Selesaikan Misi 4 Dulu'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

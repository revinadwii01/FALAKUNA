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
  MousePointerClick,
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

export type ControlledMaterialStep =
  | 'mengenal'
  | 'eksplorasi'
  | 'misi'
  | 'minigame'
  | 'refleksi';

interface UnifiedMaterialStageProps {
  shape: ShapeType;
  embedded?: boolean;
  controlledStep?: ControlledMaterialStep;
  onSelectShape: (shape: ShapeType) => void;
  onNavigate: (
    loc: AppLocationId,
    options?: { shape?: ShapeType; meeting?: MeetingNumber; missionId?: string }
  ) => void;
}

type ExploreStageNum = 1 | 2 | 3 | 4;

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
      'Assalamu’alaikum! Mari kita kenali unsur dan rumus Tabung lewat Beduk Masjid langkah demi langkah.',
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
      'Hebat sudah sampai di materi Kerucut! Amati hubungan jari-jari (r), tinggi (t), dan garis pelukis (s) secara berurutan.',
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
      'MasyaAllah, kamu sudah di Pertemuan 3! Mari ikuti tahapan untuk menaklukkan gabungan tabung, setengah bola, dan kerucut.',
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
  embedded = false,
  controlledStep,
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

  // Sequential Stage State inside Jelajah & Misi
  const savedProg = state.missionProgress[mission.id];
  const [activeStage, setActiveStage] = useState<ExploreStageNum>(() => {
    const isDone = Boolean(state.completedMissions[mission.id]);
    if (!isDone && savedProg && (savedProg.stepIdx > 0 || savedProg.completedStepIds.length > 0)) {
      return 3;
    }
    return 1;
  });

  // Mission Step State (synced with saved progress)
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
  const [replayMode, setReplayMode] = useState(false);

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
    const isDone = Boolean(state.completedMissions[mission.id]);
    setStepIdx(prog ? Math.min(prog.stepIdx, mission.steps.length - 1) : 0);
    setCompletedStepIds(prog?.completedStepIds || []);
    setSelectedChoice('');
    setNumericValue('');
    setShowHint(false);
    setFeedback(null);
    setReplayMode(false);
    setActiveStage(
      !isDone && prog && (prog.stepIdx > 0 || prog.completedStepIds.length > 0) ? 3 : 1
    );
    setResetCam((c) => c + 1);
  }, [shape]);

  const stageState = state.shapeStages[shape];
  const missionDone = Boolean(state.completedMissions[mission.id]);
  const step = mission.steps[stepIdx] || mission.steps[0];
  const showActiveMissionForm = !missionDone || replayMode;

  const isLinearControlled = Boolean(controlledStep);
  const currentViewMode: 'explore' | 'minigame' | 'formulas' = controlledStep
    ? controlledStep === 'minigame'
      ? 'minigame'
      : 'explore'
    : viewMode;
  const currentStage: ExploreStageNum = controlledStep
    ? controlledStep === 'mengenal'
      ? 1
      : controlledStep === 'eksplorasi'
        ? 2
        : controlledStep === 'misi'
          ? 3
          : 4
    : activeStage;

  useEffect(() => {
    if (!controlledStep) return;
    if (controlledStep === 'mengenal' && !stageState.mengenal) {
      markShapeStage(shape, 'mengenal');
    } else if (controlledStep === 'eksplorasi' && !stageState.eksplorasi) {
      markShapeStage(shape, 'eksplorasi');
    } else if (controlledStep === 'refleksi' && !stageState.refleksi) {
      markShapeStage(shape, 'refleksi');
    }
  }, [controlledStep, shape]);

  const markEksplorasi = () => {
    if (!stageState.eksplorasi) {
      markShapeStage(shape, 'eksplorasi');
    }
  };

  const goToStage = (target: ExploreStageNum) => {
    audioEngine.playClick();
    if (target >= 2 && !stageState.mengenal) {
      markShapeStage(shape, 'mengenal');
    }
    if (target >= 3) {
      markEksplorasi();
    }
    if (target === 4 && missionDone && !stageState.refleksi) {
      markShapeStage(shape, 'refleksi');
    }
    setActiveStage(target);
  };

  // Live math preview for Stage 2 sliders
  const liveMeasurements = useMemo(() => {
    const pi = radius % 7 === 0 ? 22 / 7 : 3.14;
    const unitLen = shape === 'tabung' || shape === 'kerucut' ? 'cm' : 'm';
    const unitArea = `${unitLen}²`;
    const unitVol = `${unitLen}³`;

    if (shape === 'tabung') {
      const selimut = Math.round(2 * pi * radius * height);
      const luas = Math.round(2 * pi * radius * (radius + height));
      const vol = Math.round(pi * radius * radius * height);
      return {
        items: [
          { label: 'Luas Selimut (2πrt)', value: `${selimut.toLocaleString('id-ID')} ${unitArea}` },
          { label: 'Luas Permukaan (2πr(r+t))', value: `${luas.toLocaleString('id-ID')} ${unitArea}` },
          { label: 'Volume (πr²t)', value: `${vol.toLocaleString('id-ID')} ${unitVol}` },
        ],
      };
    }
    if (shape === 'setengah_bola') {
      const luasKubah = Math.round(2 * pi * radius * radius);
      const luasPadat = Math.round(3 * pi * radius * radius);
      const vol = Math.round((2 / 3) * pi * radius * radius * radius);
      return {
        items: [
          { label: 'Luas ½ Bola Berongga (2πr²)', value: `${luasKubah.toLocaleString('id-ID')} ${unitArea}` },
          { label: 'Luas ½ Bola Pejal (3πr²)', value: `${luasPadat.toLocaleString('id-ID')} ${unitArea}` },
          { label: 'Volume ½ Bola (⅔πr³)', value: `${vol.toLocaleString('id-ID')} ${unitVol}` },
        ],
      };
    }
    if (shape === 'kerucut') {
      const s = Number(Math.sqrt(radius * radius + height * height).toFixed(1));
      const selimut = Math.round(pi * radius * s);
      const vol = Math.round((1 / 3) * pi * radius * radius * height);
      return {
        items: [
          { label: 'Garis Pelukis (s = √(r²+t²))', value: `${s.toLocaleString('id-ID')} ${unitLen}` },
          { label: 'Luas Selimut (πrs)', value: `${selimut.toLocaleString('id-ID')} ${unitArea}` },
          { label: 'Volume (⅓πr²t)', value: `${vol.toLocaleString('id-ID')} ${unitVol}` },
        ],
      };
    }
    const luasLuar = Math.round(2 * pi * radius * height + 2 * pi * radius * radius);
    const volGab = Math.round(
      pi * radius * radius * height + (2 / 3) * pi * radius * radius * radius
    );
    return {
      items: [
        { label: 'Luas Luar (Selimut + Kubah)', value: `${luasLuar.toLocaleString('id-ID')} ${unitArea}` },
        { label: 'Volume Gabungan (V₁ + V₂)', value: `${volGab.toLocaleString('id-ID')} ${unitVol}` },
      ],
    };
  }, [shape, radius, height]);

  const handlePartClick3D = (partId: SolidPartId, label: string) => {
    setHighlightedPart(partId);
    setClickedPartLabel(label);

    if (currentStage === 3 && showActiveMissionForm && step.type === 'inspect_3d') {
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
      setReplayMode(false);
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

  const stageItems = useMemo(
    () => [
      { num: 1 as ExploreStageNum, label: 'Mengenal Bangun', done: stageState.mengenal },
      { num: 2 as ExploreStageNum, label: 'Eksplorasi 3D', done: stageState.eksplorasi },
      {
        num: 3 as ExploreStageNum,
        label: 'Kerjakan Misi',
        done: missionDone || stageState.tantangan,
      },
      { num: 4 as ExploreStageNum, label: 'Nilai Islam', done: stageState.refleksi },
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
      {/* TOP MODE SWITCHER (Hidden in linear single-track mode) */}
      {!isLinearControlled && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {!embedded ? (
            <div className="falakuna-btn-emerald rounded-2xl px-6 py-2.5 shadow-md text-center lg:text-left">
              <h1 className="text-lg sm:text-xl font-bold text-[#FFE066]">
                Bangun Ruang Sisi Lengkung — {meta.title}
              </h1>
              <p className="text-xs font-bold text-white/95">{meta.objectBadge}</p>
            </div>
          ) : (
            <div className="px-3.5 py-2 rounded-xl bg-white border border-[#D4A12A] text-xs font-bold text-[#043927]">
              Materi Aktif: <span className="text-[#085A3F]">{meta.objectBadge}</span>
            </div>
          )}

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
                Alur Belajar & Misi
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
      )}

      {/* MODE: MINI-GAME 3D */}
      {currentViewMode === 'minigame' && (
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

      {/* MODE: FORMULAS & EXAMPLES */}
      {currentViewMode === 'formulas' && (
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

      {/* MODE: SEQUENTIAL 4-STAGE FLOW */}
      {currentViewMode === 'explore' && (
        <div className="space-y-4">
          {!isLinearControlled && (
            <div className="bg-white border-2 border-[#D4A12A] rounded-2xl p-2.5 shadow-sm">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                {stageItems.map((st) => {
                  const isActive = currentStage === st.num;
                  return (
                    <button
                      key={st.num}
                      type="button"
                      onClick={() => goToStage(st.num)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        isActive
                          ? 'falakuna-btn-emerald border-[#F2C94C] text-white shadow-sm'
                          : st.done
                            ? 'bg-[#EAF8F1] border-[#0D9468] text-[#043927] hover:bg-[#D1F2E2]'
                            : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#2B4C40] hover:border-[#085A3F]'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          isActive
                            ? 'bg-[#FFE066] text-[#043927]'
                            : st.done
                              ? 'bg-[#0D9468] text-white'
                              : 'bg-white border border-[#94A3B8] text-[#043927]'
                        }`}
                      >
                        {st.done && !isActive ? '✓' : st.num}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-[10px] font-bold uppercase tracking-wide ${
                            isActive ? 'text-[#FFE066]' : 'text-[#085A3F]'
                          }`}
                        >
                          Tahap {st.num}
                        </p>
                        <p className="text-xs font-bold truncate">{st.label}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= TAHAP 1: MENGENAL BANGUN & RUMUS ================= */}
          {currentStage === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Left/Center: 3D Preview + Guide */}
                <div className="lg:col-span-7 flex flex-col gap-3">
                  <div className="falakuna-dialogue-box rounded-2xl p-3.5 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full border-2 border-[#D4A12A] overflow-hidden shrink-0 bg-[#E6F4EE]">
                      <img
                        src={guideInfo.avatar}
                        alt={guideInfo.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded bg-[#085A3F] text-[#FFE066] text-[11px] font-bold">
                        {guideInfo.name} · Tahap 1 dari 4
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-[#0A261C] mt-0.5">
                        {meta.greeting}
                      </p>
                    </div>
                  </div>

                  <div className="relative rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-b from-[#CBE9FA] to-[#F5EFE2] overflow-hidden min-h-[340px] flex-1 shadow-md">
                    <GeometryExplorer3D
                      shape={shape}
                      radiusParam={radius}
                      heightParam={height}
                      explodeAmount={0}
                      showNet={false}
                      showCrossSection={false}
                      showDimensions
                      compareFullSphere={false}
                      highlightedPart={highlightedPart}
                      resetCameraNonce={resetCam}
                      onPartClick={handlePartClick3D}
                    />
                    <div className="falakuna-btn-emerald absolute top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full pointer-events-none whitespace-nowrap">
                      <span className="text-xs font-bold text-[#FFE066]">{meta.objectBadge}</span>
                    </div>
                    {clickedPartLabel && (
                      <div className="absolute top-12 left-3 bg-[#043927]/95 border border-[#F2C94C] text-white px-3 py-1 rounded-lg text-xs font-bold pointer-events-none">
                        Bagian: <span className="text-[#FFE066]">{clickedPartLabel}</span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setResetCam((c) => c + 1);
                      }}
                      className="falakuna-btn-emerald absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-white cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#FFE066]" />
                      <span>Putar / Reset Posisi</span>
                    </button>
                  </div>
                </div>

                {/* Right: Mengenal Diagram + Rumus Inti */}
                <div className="lg:col-span-5 flex flex-col gap-3">
                  <div className="rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-b from-[#0A6245] to-[#043927] text-white p-4 space-y-3 shadow-md">
                    <div>
                      <h2 className="text-lg font-bold text-[#FFE066]">Mengenal {meta.shortName}</h2>
                      <p className="text-xs text-white/95 mt-1 leading-relaxed">{meta.summary}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 items-center bg-[#043927]/70 border border-[#F2C94C]/40 rounded-xl p-3">
                      <div className="flex items-center justify-center">
                        {shape === 'tabung' && (
                          <svg viewBox="0 0 140 110" className="w-24 h-20" aria-hidden="true">
                            <ellipse cx="62" cy="22" rx="34" ry="11" fill="#38BDF8" fillOpacity="0.4" stroke="#7DD3FC" strokeWidth="2" />
                            <path d="M28 22 L28 84 A34 11 0 0 0 96 84 L96 22" fill="#0EA5E9" fillOpacity="0.3" stroke="#7DD3FC" strokeWidth="2" />
                            <line x1="62" y1="22" x2="96" y2="22" stroke="#EF4444" strokeWidth="2.5" />
                            <text x="76" y="18" fill="#FCA5A5" fontSize="11" fontWeight="bold">r</text>
                            <line x1="108" y1="22" x2="108" y2="84" stroke="#FACC15" strokeWidth="2" />
                            <text x="114" y="56" fill="#FACC15" fontSize="12" fontWeight="bold">t</text>
                          </svg>
                        )}
                        {shape === 'setengah_bola' && (
                          <svg viewBox="0 0 140 100" className="w-24 h-20" aria-hidden="true">
                            <path d="M24 72 A46 46 0 0 1 116 72 Z" fill="#10B981" fillOpacity="0.45" stroke="#6EE7B7" strokeWidth="2" />
                            <ellipse cx="70" cy="72" rx="46" ry="13" fill="#34D399" fillOpacity="0.35" stroke="#FACC15" strokeWidth="2" />
                            <line x1="70" y1="72" x2="116" y2="72" stroke="#EF4444" strokeWidth="2.5" />
                            <text x="90" y="67" fill="#FCA5A5" fontSize="11" fontWeight="bold">r</text>
                          </svg>
                        )}
                        {shape === 'kerucut' && (
                          <svg viewBox="0 0 140 110" className="w-24 h-20" aria-hidden="true">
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
                          <svg viewBox="0 0 140 110" className="w-24 h-20" aria-hidden="true">
                            <path d="M40 46 A30 30 0 0 1 100 46 Z" fill="#10B981" fillOpacity="0.45" stroke="#6EE7B7" strokeWidth="2" />
                            <rect x="40" y="46" width="60" height="44" fill="#38BDF8" fillOpacity="0.3" stroke="#7DD3FC" strokeWidth="2" />
                            <ellipse cx="70" cy="90" rx="30" ry="8" fill="none" stroke="#7DD3FC" strokeWidth="2" />
                          </svg>
                        )}
                      </div>
                      <div className="space-y-1 text-xs">
                        <p className="font-bold text-[#FFE066]">Keterangan:</p>
                        {meta.legend.map((item) => (
                          <div key={item.symbol} className="flex items-center gap-1.5">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="font-bold text-[#FFE066]">{item.symbol}</span>
                            <span className="text-white/95 truncate">{item.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Konsep Penting */}
                  <div className="rounded-2xl border-2 border-[#D4A12A] bg-white p-4 space-y-2.5 flex-1 shadow-sm">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#043927]">
                      <BookOpen className="w-4 h-4 text-[#085A3F]" />
                      <span>Konsep & Rumus Penting</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {spec.formulas.map((f) => (
                        <div key={f.label} className="p-2.5 rounded-xl bg-[#F4F8FA] border border-[#CBD5E1]">
                          <p className="text-[11px] font-bold text-[#085A3F]">{f.label}</p>
                          <p className="text-sm font-bold text-[#043927] mt-0.5">{f.expr}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stage 1 Bottom Bar */}
              {!isLinearControlled && (
                <div className="falakuna-dialogue-box rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-bold text-[#085A3F]">
                    Tahap 1 selesai dipelajari? Lanjutkan ke tahap berikutnya secara berurutan.
                  </span>
                  <button
                    type="button"
                    onClick={() => goToStage(2)}
                    className="falakuna-ribbon-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-[#043927] cursor-pointer"
                  >
                    <span>Lanjut ke Tahap 2: Eksplorasi 3D</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================= TAHAP 2: EKSPLORASI UKURAN 3D ================= */}
          {currentStage === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Left: Interactive 3D Viewport */}
                <div className="lg:col-span-7 relative rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-b from-[#CBE9FA] to-[#F5EFE2] overflow-hidden min-h-[380px] shadow-md">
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
                  <div className="falakuna-btn-emerald absolute top-3 left-3 px-3.5 py-1 rounded-full text-xs font-bold text-[#FFE066] pointer-events-none">
                    Tahap 2 · Laboratorium {meta.shortName}
                  </div>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-wrap items-center justify-center gap-1.5 w-[94%]">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setResetCam((c) => c + 1);
                      }}
                      className="falakuna-btn-emerald inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#FFE066]" />
                      <span>Reset</span>
                    </button>

                    {(shape === 'tabung' || shape === 'kerucut') && (
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playClick();
                          setShowNet((v) => !v);
                          markEksplorasi();
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer border-2 ${
                          showNet
                            ? 'bg-[#FFE066] text-[#043927] border-[#9A6B06]'
                            : 'falakuna-btn-emerald text-white'
                        }`}
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>{showNet ? 'Tutup Jaring' : 'Lihat Jaring-Jaring'}</span>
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

                {/* Right: Sliders + Real-time Calculations */}
                <div className="lg:col-span-5 rounded-2xl border-2 border-[#D4A12A] bg-white p-5 flex flex-col justify-between space-y-4 shadow-md">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-base font-bold text-[#043927]">
                      <Search className="w-5 h-5 text-[#085A3F]" />
                      <span>Ubah Ukuran & Amati Hasilnya</span>
                    </div>

                    <div className="space-y-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1]">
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

                    <div className="space-y-2">
                      <p className="text-xs font-bold text-[#085A3F]">
                        Hasil Hitungan Otomatis (π = {radius % 7 === 0 ? '22/7' : '3,14'}):
                      </p>
                      {liveMeasurements.items.map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#EAF8F1] border border-[#0D9468]/40"
                        >
                          <span className="text-xs font-bold text-[#043927]">{item.label}</span>
                          <span className="text-sm font-bold text-[#085A3F] tabular-nums">
                            {item.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-[#2B4C40] bg-[#FFF8E7] border border-[#D4A12A]/60 rounded-xl p-3">
                    Coba buka <strong>Jaring-Jaring</strong>, <strong>Penampang</strong>, atau tombol{' '}
                    <strong>Pisahkan</strong> pada objek 3D sebelum masuk ke tahap Misi!
                  </p>
                </div>
              </div>

              {/* Stage 2 Bottom Bar */}
              {!isLinearControlled && (
                <div className="falakuna-dialogue-box rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStage(1)}
                    className="falakuna-btn-emerald inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#FFE066]" />
                    <span>Kembali ke Tahap 1</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => goToStage(3)}
                    className="falakuna-ribbon-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-[#043927] cursor-pointer"
                  >
                    <span>Lanjut ke Tahap 3: Kerjakan Misi</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================= TAHAP 3: KERJAKAN MISI BERUNTUN ================= */}
          {currentStage === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Left: Dedicated 3D Mission Model */}
                <div className="lg:col-span-6 relative rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-b from-[#CBE9FA] to-[#F5EFE2] overflow-hidden min-h-[380px] shadow-md">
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

                  <div className="falakuna-btn-emerald absolute top-3 left-3 px-3.5 py-1 rounded-full text-xs font-bold text-[#FFE066] pointer-events-none">
                    Objek 3D · {meta.objectBadge}
                  </div>

                  {showActiveMissionForm && step.type === 'inspect_3d' && (
                    <div className="absolute top-12 left-3 right-3 bg-[#FFF8E7]/95 border-2 border-[#D4A12A] text-[#043927] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 pointer-events-none shadow-sm">
                      <MousePointerClick className="w-4 h-4 text-[#085A3F] shrink-0" />
                      <span>Klik langsung bagian objek pada gambar 3D ini!</span>
                    </div>
                  )}

                  {clickedPartLabel && (
                    <div className="absolute bottom-14 left-3 bg-[#043927]/95 border border-[#F2C94C] text-white px-3 py-1 rounded-lg text-xs font-bold pointer-events-none">
                      Bagian diklik: <span className="text-[#FFE066]">{clickedPartLabel}</span>
                    </div>
                  )}

                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-wrap items-center justify-center gap-1.5 w-[94%]">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setResetCam((c) => c + 1);
                      }}
                      className="falakuna-btn-emerald inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold text-white cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#FFE066]" />
                      <span>Putar / Reset</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setExplode((v) => (v > 0 ? 0 : 0.8));
                        setShowNet(false);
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

                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setShowCross((v) => !v);
                      }}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer border-2 ${
                        showCross
                          ? 'bg-[#FFE066] text-[#043927] border-[#9A6B06]'
                          : 'falakuna-btn-emerald text-white'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Penampang</span>
                    </button>
                  </div>
                </div>

                {/* Right: Spacious Single-Step Sequential Mission Card */}
                <section className="lg:col-span-6 rounded-2xl border-2 border-[#D4A12A] bg-white overflow-hidden flex flex-col shadow-md">
                  <div className="bg-gradient-to-r from-[#085A3F] to-[#043927] px-5 py-3 flex items-center justify-between border-b border-[#F2C94C]">
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-[#FFE066] fill-[#FFE066]" />
                      <div>
                        <h2 className="text-sm sm:text-base font-bold text-white">
                          {mission.title}
                        </h2>
                        <p className="text-[11px] font-bold text-[#FFE066]">
                          Kerjakan berurutan dari Langkah 1 hingga selesai
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#FFE066] text-[#043927] text-xs font-bold">
                      +{mission.points} Poin
                    </span>
                  </div>

                  {/* Stepper Strip: Langkah 1 -> Langkah 2 -> Langkah 3 */}
                  <div className="px-5 py-3 bg-[#FFFDF7] border-b border-[#E2E8F0] flex items-center gap-2">
                    {mission.steps.map((ms, idx) => {
                      const isStepDone = completedStepIds.includes(ms.id) || missionDone;
                      const isCurrent = showActiveMissionForm && idx === stepIdx;
                      const isAccessible = isStepDone || idx <= stepIdx;

                      return (
                        <button
                          key={ms.id}
                          type="button"
                          disabled={!isAccessible || !showActiveMissionForm}
                          onClick={() => {
                            if (!isAccessible || !showActiveMissionForm) return;
                            audioEngine.playClick();
                            setStepIdx(idx);
                            setSelectedChoice('');
                            setNumericValue('');
                            setShowHint(false);
                            setFeedback(null);
                          }}
                          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-xs font-bold transition-colors ${
                            isCurrent
                              ? 'bg-[#085A3F] border-[#043927] text-[#FFE066]'
                              : isStepDone
                                ? 'bg-[#EAF8F1] border-[#0D9468] text-[#085A3F] cursor-pointer'
                                : 'bg-white border-[#CBD5E1] text-[#64748B] cursor-not-allowed'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                              isCurrent
                                ? 'bg-[#FFE066] text-[#043927]'
                                : isStepDone
                                  ? 'bg-[#0D9468] text-white'
                                  : 'bg-[#E2E8F0] text-[#475569]'
                            }`}
                          >
                            {isStepDone && !isCurrent ? '✓' : idx + 1}
                          </span>
                          <span>Langkah {idx + 1}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    {showActiveMissionForm ? (
                      <>
                        <div className="space-y-4">
                          <div className="flex items-start gap-2.5">
                            <HelpCircle className="w-5 h-5 text-[#EAB308] shrink-0 mt-0.5" />
                            <p className="text-sm sm:text-base font-bold text-[#0A261C] leading-snug">
                              {step.prompt}
                            </p>
                          </div>

                          {step.type === 'inspect_3d' && (
                            <div className="p-4 rounded-xl bg-[#EAF8F1] border border-[#0D9468] space-y-1.5">
                              <p className="text-xs font-bold text-[#085A3F]">
                                Petunjuk Aksi:
                              </p>
                              <p className="text-xs text-[#043927]">
                                Arahkan kursor dan klik langsung bagian yang diminta pada objek 3D di sebelah kiri.
                                {clickedPartLabel
                                  ? ` Terakhir diklik: ${clickedPartLabel}.`
                                  : ''}
                              </p>
                            </div>
                          )}

                          {step.type === 'choice' && step.options && (
                            <div className="space-y-2">
                              {step.options.map((opt) => (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => {
                                    audioEngine.playClick();
                                    setSelectedChoice(opt.id);
                                    setFeedback(null);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                                    selectedChoice === opt.id
                                      ? 'bg-[#085A3F] text-white border-[#043927]'
                                      : 'bg-[#F8FAFC] text-[#0A261C] border-[#CBD5E1] hover:border-[#085A3F]'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          )}

                          {step.type === 'numeric_input' && (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                inputMode="decimal"
                                value={numericValue}
                                onChange={(e) => {
                                  setNumericValue(e.target.value);
                                  setFeedback(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && numericValue.trim()) {
                                    handleCheckAnswer();
                                  }
                                }}
                                placeholder="Ketik jawaban angka..."
                                className="flex-1 px-4 py-3 text-sm font-bold rounded-xl border-2 border-[#CBD5E1] bg-white text-[#043927] focus:outline-none focus:border-[#085A3F]"
                              />
                              {step.unit && (
                                <span className="px-3.5 py-3 text-sm font-bold rounded-xl bg-[#FFF8E7] border-2 border-[#D4A12A] text-[#043927]">
                                  {step.unit}
                                </span>
                              )}
                            </div>
                          )}

                          {feedback && (
                            <div
                              className={`text-xs sm:text-sm font-bold px-4 py-3 rounded-xl border ${
                                feedback.ok
                                  ? 'bg-[#EAF8F1] border-[#0D9468] text-[#085A3F]'
                                  : 'bg-red-50 border-red-200 text-red-700'
                              }`}
                            >
                              {feedback.text}
                            </div>
                          )}

                          {showHint && (
                            <div className="text-xs text-[#78350F] bg-[#FFFBEB] border border-[#FCD34D] rounded-xl px-4 py-2.5">
                              <strong>Bantuan:</strong> {step.hint}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0]">
                          <button
                            type="button"
                            onClick={() => setShowHint((v) => !v)}
                            className="text-xs font-bold text-[#9A6B06] underline cursor-pointer"
                          >
                            {showHint ? 'Tutup Bantuan' : 'Butuh Bantuan?'}
                          </button>

                          {feedback?.ok || completedStepIds.includes(step.id) ? (
                            <button
                              type="button"
                              onClick={handleAdvanceStep}
                              className="falakuna-ribbon-gold inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-[#043927] cursor-pointer"
                            >
                              <span>
                                {stepIdx + 1 < mission.steps.length
                                  ? `Lanjut ke Langkah ${stepIdx + 2}`
                                  : 'Selesaikan Misi ✓'}
                              </span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          ) : (
                            step.type !== 'inspect_3d' && (
                              <button
                                type="button"
                                onClick={handleCheckAnswer}
                                className="falakuna-btn-emerald px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white cursor-pointer"
                              >
                                ✓ Periksa Jawaban
                              </button>
                            )
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="my-auto text-center space-y-4 py-6">
                        <CheckCircle2 className="w-12 h-12 text-[#0D9468] mx-auto" />
                        <div className="space-y-1">
                          <h3 className="text-lg font-bold text-[#043927]">
                            Misi Selesai! (+{mission.points} Poin)
                          </h3>
                          <p className="text-sm font-semibold text-[#2B4C40]">
                            Lencana <strong>{mission.badgeTitle}</strong> telah kamu raih.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              audioEngine.playClick();
                              setStepIdx(0);
                              setSelectedChoice('');
                              setNumericValue('');
                              setFeedback(null);
                              setReplayMode(true);
                            }}
                            className="px-4 py-2 rounded-full border-2 border-[#085A3F] text-xs font-bold text-[#085A3F] hover:bg-[#EAF8F1] cursor-pointer"
                          >
                            Latihan Ulang
                          </button>
                          {!isLinearControlled ? (
                            <button
                              type="button"
                              onClick={() => goToStage(4)}
                              className="falakuna-ribbon-gold inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-[#043927] cursor-pointer"
                            >
                              <span>Lanjut ke Tahap 4: Nilai Islam</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-[#085A3F] bg-[#EAF8F1] px-4 py-2 rounded-full border border-[#0D9468]">
                              ✓ Tekan tombol &ldquo;Selanjutnya&rdquo; di bawah!
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              </div>

              {/* Stage 3 Bottom Bar */}
              {!isLinearControlled && (
                <div className="falakuna-dialogue-box rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStage(2)}
                    className="falakuna-btn-emerald inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#FFE066]" />
                    <span>Kembali ke Tahap 2</span>
                  </button>

                  <button
                    type="button"
                    disabled={teacherConfig.strictSequence && !missionDone}
                    onClick={() => goToStage(4)}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors ${
                      !teacherConfig.strictSequence || missionDone
                        ? 'falakuna-ribbon-gold text-[#043927] cursor-pointer'
                        : 'bg-[#E2E8F0] text-[#64748B] border border-[#CBD5E1] cursor-not-allowed'
                    }`}
                  >
                    <span>
                      {!teacherConfig.strictSequence || missionDone
                        ? 'Lanjut ke Tahap 4: Nilai Islam'
                        : 'Selesaikan Semua Langkah Misi Dulu'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================= TAHAP 4: NILAI ISLAM & REFLEKSI ================= */}
          {currentStage === 4 && (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-[#D4A12A] bg-white overflow-hidden shadow-md">
                <div className="bg-gradient-to-r from-[#085A3F] to-[#043927] px-5 py-3 flex items-center justify-between border-b border-[#F2C94C]">
                  <span className="flex items-center gap-2 text-base font-bold text-white">
                    <Landmark className="w-5 h-5 text-[#FFE066]" />
                    <span>Tahap 4 · Nilai Islam & Refleksi Akhir</span>
                  </span>
                  <span className="text-xs font-bold text-[#FFE066]">{meta.title}</span>
                </div>

                <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full border-2 border-[#D4A12A] overflow-hidden shrink-0 bg-[#E6F4EE]">
                        <img
                          src={guideInfo.avatar}
                          alt={guideInfo.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#085A3F]">{mission.islamicRef.valueTitle}</p>
                        <h3 className="text-lg font-bold text-[#043927]">
                          Hikmah Belajar {meta.shortName}
                        </h3>
                      </div>
                    </div>

                    <p className="text-sm text-[#0A261C] leading-relaxed font-semibold">
                      {spec.islamicValue}
                    </p>

                    <div className="p-4 rounded-xl bg-[#FFFDF7] border-2 border-[#D4A12A]/60 space-y-2">
                      <p className="text-right text-lg font-bold text-[#043927] leading-loose">
                        {mission.islamicRef.arabic}
                      </p>
                      <p className="text-xs sm:text-sm text-[#2B4C40]">
                        &ldquo;{mission.islamicRef.translation}&rdquo;
                      </p>
                      <p className="text-xs font-bold text-[#9A6B06]">
                        ({mission.islamicRef.source})
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-5 rounded-2xl bg-[#EAF8F1] border-2 border-[#0D9468]/40 p-5 space-y-4">
                    <h4 className="text-sm font-bold text-[#043927]">Ringkasan Perjalananmu:</h4>
                    <div className="space-y-2">
                      {stageItems.map((st) => (
                        <div
                          key={st.num}
                          className="flex items-center justify-between px-3 py-2 rounded-xl bg-white border border-[#CBD5E1]"
                        >
                          <span className="text-xs font-bold text-[#043927]">
                            Tahap {st.num}: {st.label}
                          </span>
                          <span
                            className={`text-xs font-bold ${
                              st.done ? 'text-[#0D9468]' : 'text-[#9A6B06]'
                            }`}
                          >
                            {st.done ? '✓ Tuntas' : 'Berlangsung'}
                          </span>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSuccess();
                        markShapeStage(shape, 'refleksi');
                      }}
                      className={`w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-bold cursor-pointer border-2 ${
                        stageState.refleksi
                          ? 'bg-[#085A3F] border-[#043927] text-[#FFE066]'
                          : 'bg-[#FFE484] border-[#9A6B06] text-[#043927]'
                      }`}
                    >
                      {stageState.refleksi
                        ? '✓ Refleksi Telah Dipahami'
                        : 'Tandai Refleksi Dipahami'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Stage 4 Bottom Bar */}
              {!isLinearControlled && (
                <div className="falakuna-dialogue-box rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStage(3)}
                    className="falakuna-btn-emerald inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#FFE066]" />
                    <span>Kembali ke Tahap 3 (Misi)</span>
                  </button>

                  <button
                    type="button"
                    disabled={!canGoNext}
                    onClick={handleGoNextMaterial}
                    className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors ${
                      canGoNext
                        ? 'falakuna-ribbon-gold text-[#043927] cursor-pointer'
                        : 'bg-[#E2E8F0] text-[#64748B] border border-[#CBD5E1] cursor-not-allowed'
                    }`}
                  >
                    <span>
                      {nextShape
                        ? canGoNext
                          ? `Lanjut ke Materi ${SHAPE_META[nextShape].shortName}`
                          : `Selesaikan Misi ${meta.shortName} Dulu`
                        : missionDone
                          ? 'Lanjut ke Musyawarah Kelompok'
                          : 'Selesaikan Misi Gabungan Dulu'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

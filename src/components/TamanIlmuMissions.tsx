import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  Lock,
  MousePointerClick,
} from 'lucide-react';
import { GeometryExplorer3D } from '../three/GeometryExplorer3D';
import { GuideCharacter } from './GuideCharacter';
import { useProgress } from '../context/ProgressContext';
import { AppLocationId, MeetingNumber, ShapeType, SolidPartId } from '../types/falakuna';
import { audioEngine } from '../utils/audioEngine';

interface TamanIlmuMissionsProps {
  initialMissionId?: string;
  onNavigate?: (
    loc: AppLocationId,
    options?: { shape?: ShapeType; meeting?: MeetingNumber; missionId?: string }
  ) => void;
}

export const TamanIlmuMissions: React.FC<TamanIlmuMissionsProps> = ({
  initialMissionId,
  onNavigate,
}) => {
  const {
    state,
    effectiveMissions,
    isMissionUnlocked,
    saveMissionStepProgress,
    completeMission,
    getNextStepRecommendation,
  } = useProgress();

  const [selectedMissionId, setSelectedMissionId] = useState<string>(() => {
    if (initialMissionId) {
      const target = effectiveMissions.find((m) => m.id === initialMissionId);
      if (target && isMissionUnlocked(target)) return target.id;
    }
    const firstActive = effectiveMissions.find(
      (m) => isMissionUnlocked(m) && !state.completedMissions[m.id]
    );
    return (firstActive || effectiveMissions[0]).id;
  });

  const mission =
    effectiveMissions.find((m) => m.id === selectedMissionId) || effectiveMissions[0];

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
  const [missionDone, setMissionDone] = useState(false);
  const [showDims, setShowDims] = useState(true);
  const [showCross, setShowCross] = useState(false);
  const [highlightedPart, setHighlightedPart] = useState<SolidPartId | null>(null);

  // Sync step progress when initialMissionId changes externally (e.g. clicking "Lanjutkan")
  useEffect(() => {
    if (initialMissionId) {
      const target = effectiveMissions.find((m) => m.id === initialMissionId);
      if (target && isMissionUnlocked(target)) {
        setSelectedMissionId(target.id);
        const prog = state.missionProgress[target.id];
        setStepIdx(prog ? Math.min(prog.stepIdx, target.steps.length - 1) : 0);
        setCompletedStepIds(prog?.completedStepIds || []);
        setSelectedChoice('');
        setNumericValue('');
        setShowHint(false);
        setFeedback(null);
        setMissionDone(false);
        setHighlightedPart(null);
        setShowCross(false);
      }
    }
  }, [initialMissionId]);

  const step = mission.steps[stepIdx] || mission.steps[0];
  const isCompletedBefore = Boolean(state.completedMissions[mission.id]);
  const nextRec = getNextStepRecommendation();

  const selectMission = (missionId: string, forceRestart = false) => {
    const target = effectiveMissions.find((m) => m.id === missionId);
    if (!target || !isMissionUnlocked(target)) return;
    audioEngine.playClick();
    setSelectedMissionId(missionId);
    const prog = forceRestart ? undefined : state.missionProgress[missionId];
    const restoredIdx = prog ? Math.min(prog.stepIdx, target.steps.length - 1) : 0;
    setStepIdx(restoredIdx);
    setCompletedStepIds(prog?.completedStepIds || []);
    if (forceRestart) {
      saveMissionStepProgress(missionId, 0, []);
    }
    setSelectedChoice('');
    setNumericValue('');
    setShowHint(false);
    setFeedback(null);
    setMissionDone(false);
    setHighlightedPart(null);
    setShowCross(false);
  };

  const recordStepSolved = (stepId: string) => {
    const nextDoneIds = completedStepIds.includes(stepId)
      ? completedStepIds
      : [...completedStepIds, stepId];
    setCompletedStepIds(nextDoneIds);
    saveMissionStepProgress(mission.id, stepIdx, nextDoneIds);
  };

  const advanceOrFinish = () => {
    if (stepIdx + 1 < mission.steps.length) {
      const nextIdx = stepIdx + 1;
      setStepIdx(nextIdx);
      saveMissionStepProgress(mission.id, nextIdx, completedStepIds);
      setSelectedChoice('');
      setNumericValue('');
      setShowHint(false);
      setFeedback(null);
      setHighlightedPart(null);
    } else {
      setMissionDone(true);
      completeMission(mission.id, mission.points, mission.badgeId);
      audioEngine.speak(
        `MasyaAllah! Kamu menuntaskan ${mission.number} dan meraih lencana ${mission.badgeTitle}.`
      );
    }
  };

  const handle3DPartPick = (partId: SolidPartId) => {
    if (missionDone || step.type !== 'inspect_3d') return;
    setHighlightedPart(partId);

    const isAlasOrTutupMatch =
      mission.id === 'misi-1' &&
      step.targetPartId === 'tutup' &&
      (partId === 'alas' || partId === 'tutup');

    if (partId === step.targetPartId || isAlasOrTutupMatch) {
      audioEngine.playSuccess();
      setFeedback({ ok: true, text: step.explanationCorrect });
      recordStepSolved(step.id);
    } else {
      audioEngine.playError();
      setFeedback({ ok: false, text: step.explanationWrong });
    }
  };

  const handleCheckStep = () => {
    if (step.type === 'choice') {
      if (!selectedChoice) return;
      if (selectedChoice === step.correctAnswer) {
        audioEngine.playSuccess();
        setFeedback({ ok: true, text: step.explanationCorrect });
        recordStepSolved(step.id);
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
        setFeedback({ ok: true, text: step.explanationCorrect });
        recordStepSolved(step.id);
      } else {
        audioEngine.playError();
        setFeedback({ ok: false, text: step.explanationWrong });
      }
    }
  };

  const missionProgressLabel = useMemo(() => {
    const saved = state.missionProgress[mission.id];
    if (saved && saved.stepIdx > 0 && !isCompletedBefore) {
      return `Melanjutkan Langkah ${saved.stepIdx + 1}`;
    }
    return isCompletedBefore ? 'Sudah Tuntas' : 'Misi Aktif';
  }, [state.missionProgress, mission.id, isCompletedBefore]);

  return (
    <div className="space-y-5">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#065F46]">
            Pertemuan {mission.meeting} · Taman Ilmu
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#043927]">
            Misi Geometri Terstruktur
          </h1>
        </div>

        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('pertemuan')}
            className="self-start sm:self-auto px-3.5 py-2 text-xs font-semibold rounded-xl border border-[#D9CEB8] bg-[#FDFBF7] text-[#043927] hover:bg-[#F3EDE0] cursor-pointer"
          >
            Kembali ke Alur 3 Pertemuan
          </button>
        )}
      </div>

      {/* Ordered Mission Selector Strip (with Lock State) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {effectiveMissions.map((m) => {
          const done = Boolean(state.completedMissions[m.id]);
          const unlocked = isMissionUnlocked(m);
          const active = m.id === mission.id;
          const savedStep = state.missionProgress[m.id]?.stepIdx || 0;

          return (
            <button
              key={m.id}
              type="button"
              disabled={!unlocked}
              onClick={() => selectMission(m.id)}
              className={`text-left p-3 rounded-xl border transition-colors ${
                !unlocked
                  ? 'bg-[#F3EDE0]/70 border-[#D9CEB8] text-[#354F46]/70 cursor-not-allowed'
                  : active
                    ? 'bg-[#065F46] text-[#FAF7F0] border-[#043927] cursor-pointer'
                    : 'bg-[#FDFBF7] text-[#0E221B] border-[#D9CEB8] hover:bg-[#F3EDE0] cursor-pointer'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                <span className={active ? 'text-[#D4AF37]' : 'text-[#065F46]'}>
                  Pertemuan {m.meeting} · {m.number}
                </span>
                {!unlocked ? (
                  <Lock className="w-3.5 h-3.5 text-[#8E680A]" />
                ) : done ? (
                  <CheckCircle2
                    className={`w-4 h-4 ${active ? 'text-[#D4AF37]' : 'text-[#059669]'}`}
                  />
                ) : savedStep > 0 ? (
                  <span className={active ? 'text-[#FAF7F0]' : 'text-[#8E680A]'}>
                    Langkah {savedStep + 1}
                  </span>
                ) : null}
              </div>
              <p className="text-xs sm:text-sm font-bold truncate mt-0.5">{m.title}</p>
            </button>
          );
        })}
      </div>

      {/* Crisp 1-line Guide Brief */}
      <GuideCharacter character={mission.guide} compact message={mission.story} />

      {/* Two-Zone Interactive Mission Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive 3D Viewport */}
        <div className="lg:col-span-6 flex flex-col bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl overflow-hidden">
          <div className="relative h-[350px] sm:h-[430px] w-full bg-[#F5EFE2]">
            <GeometryExplorer3D
              shape={mission.shape}
              radiusParam={mission.defaultParams.r}
              heightParam={mission.defaultParams.t}
              explodeAmount={0}
              showNet={false}
              showCrossSection={showCross}
              showDimensions={showDims}
              highlightedPart={highlightedPart}
              onPartClick={(partId) => handle3DPartPick(partId)}
            />

            <div className="absolute top-3 left-3 bg-[#FAF7F0]/95 border border-[#D9CEB8] rounded-lg px-3 py-1.5 pointer-events-none">
              <p className="text-[11px] text-[#065F46] font-semibold">
                {mission.number} · Pertemuan {mission.meeting}
              </p>
              <p className="text-sm font-bold text-[#043927]">{mission.title}</p>
            </div>

            {step.type === 'inspect_3d' && !missionDone && (
              <div className="absolute bottom-3 left-3 bg-[#043927]/94 text-[#FAF7F0] border border-[#C59B27]/60 rounded-lg px-3 py-1.5 text-xs flex items-center gap-2 pointer-events-none">
                <MousePointerClick className="w-4 h-4 text-[#D4AF37]" />
                <span>Klik bagian pada objek 3D!</span>
              </div>
            )}
          </div>

          <div className="px-4 py-3 bg-[#FAF7F0] border-t border-[#D9CEB8] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setShowDims((v) => !v);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                  showDims
                    ? 'bg-[#C59B27] text-[#043927] border-[#8E680A]'
                    : 'bg-[#FDFBF7] border-[#D9CEB8] text-[#0E221B]'
                }`}
              >
                {showDims ? 'Sembunyikan Ukuran' : 'Garis Ukuran'}
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setShowCross((v) => !v);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                  showCross
                    ? 'bg-[#065F46] text-[#FAF7F0] border-[#043927]'
                    : 'bg-[#FDFBF7] border-[#D9CEB8] text-[#0E221B]'
                }`}
              >
                {showCross ? 'Tutup Penampang' : 'Penampang'}
              </button>
            </div>
            <span className="text-xs font-math font-bold text-[#065F46]">
              +{mission.points} Poin
            </span>
          </div>
        </div>

        {/* Right: Mission Interactive Step Card */}
        <div className="lg:col-span-6 bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl p-6 flex flex-col justify-between space-y-5">
          {!missionDone ? (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[#354F46]">
                  <span className="text-[#065F46]">
                    Langkah {stepIdx + 1} / {mission.steps.length}
                  </span>
                  <span>{missionProgressLabel}</span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-[#EFE6D2] overflow-hidden">
                  <div
                    className="h-full bg-[#065F46] transition-all duration-300"
                    style={{
                      width: `${((stepIdx + (feedback?.ok ? 1 : 0)) / mission.steps.length) * 100}%`,
                    }}
                  />
                </div>

                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#043927] leading-snug">
                  {step.prompt}
                </h2>

                {step.type === 'inspect_3d' && highlightedPart && (
                  <p className="text-xs font-bold text-[#065F46]">
                    Bagian yang diklik: {highlightedPart}
                  </p>
                )}

                {step.type === 'choice' && step.options && (
                  <div className="space-y-2.5">
                    {step.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          audioEngine.playClick();
                          setSelectedChoice(opt.id);
                          setFeedback(null);
                        }}
                        className={`w-full text-left p-3.5 rounded-xl border text-sm transition-colors cursor-pointer ${
                          selectedChoice === opt.id
                            ? 'bg-[#065F46] text-[#FAF7F0] border-[#043927] font-semibold'
                            : 'bg-[#FAF7F0] text-[#0E221B] border-[#D9CEB8] hover:bg-[#F3EDE0]'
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
                      placeholder="Ketik angka jawaban..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-[#D9CEB8] font-math text-base font-semibold text-[#043927] focus:outline-none focus:border-[#065F46]"
                    />
                    {step.unit && (
                      <span className="px-3.5 py-2.5 rounded-xl bg-[#F3EDE0] border border-[#D9CEB8] font-math text-sm font-bold text-[#043927]">
                        {step.unit}
                      </span>
                    )}
                  </div>
                )}

                <div>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setShowHint((v) => !v);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E680A] hover:underline cursor-pointer"
                  >
                    <Lightbulb className="w-4 h-4" />
                    <span>{showHint ? 'Tutup Petunjuk' : 'Lihat Petunjuk'}</span>
                  </button>
                  {showHint && (
                    <p className="mt-2 p-3 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] text-xs sm:text-sm text-[#78350F]">
                      {step.hint}
                    </p>
                  )}
                </div>

                {feedback && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs sm:text-sm leading-relaxed ${
                      feedback.ok
                        ? 'bg-[#EBF3EF] border-[#059669]/40 text-[#043927]'
                        : 'bg-[#FEF2F2] border-[#DC2626]/30 text-[#7F1D1D]'
                    }`}
                  >
                    <p className="font-bold mb-0.5">
                      {feedback.ok ? 'Tepat Sekali!' : 'Perlu Diteliti'}
                    </p>
                    <p>{feedback.text}</p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#E6DEC9]">
                {step.type !== 'inspect_3d' && !feedback?.ok ? (
                  <button
                    type="button"
                    onClick={handleCheckStep}
                    className="px-5 py-2.5 text-sm font-bold rounded-xl bg-[#065F46] text-[#FAF7F0] hover:bg-[#043927] transition-colors cursor-pointer"
                  >
                    Periksa Jawaban
                  </button>
                ) : (
                  <span className="text-xs text-[#354F46] flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-[#065F46]" />
                    {feedback?.ok
                      ? 'Langkah terverifikasi'
                      : 'Klik bagian pada model 3D di sebelah kiri'}
                  </span>
                )}

                {feedback?.ok && (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      advanceOrFinish();
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-bold rounded-xl bg-[#C59B27] text-[#043927] hover:bg-[#D4AF37] transition-colors cursor-pointer"
                  >
                    <span>
                      {stepIdx + 1 < mission.steps.length
                        ? 'Langkah Berikutnya'
                        : 'Selesaikan Misi'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="my-auto text-center space-y-5 py-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#043927] border-2 border-[#D4AF37] flex items-center justify-center">
                <Award className="w-8 h-8 text-[#D4AF37]" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#065F46]">Alhamdulillah · Misi Tuntas</p>
                <h2 className="font-display text-2xl font-bold text-[#043927]">
                  Lencana: {mission.badgeTitle}
                </h2>
                <p className="text-sm text-[#354F46]">
                  +<strong className="text-[#043927]">{mission.points} Poin</strong> tersimpan ke
                  akunmu.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#C59B27]/40 text-left">
                <p className="text-xs font-bold text-[#8E680A]">
                  Hikmah ({mission.islamicRef.source})
                </p>
                <p className="text-xs text-[#0E221B] mt-0.5">{mission.islamicRef.mathConnection}</p>
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-1">
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(nextRec.location, {
                        meeting: nextRec.meeting,
                        shape: nextRec.shape,
                        missionId: nextRec.missionId,
                      })
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl bg-[#065F46] text-[#FAF7F0] hover:bg-[#043927] cursor-pointer"
                  >
                    <span>{nextRec.label}</span>
                    <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => selectMission(mission.id, true)}
                  className="px-4 py-2.5 text-xs font-semibold rounded-xl border border-[#D9CEB8] text-[#043927] hover:bg-[#F3EDE0] cursor-pointer"
                >
                  Ulangi Misi
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

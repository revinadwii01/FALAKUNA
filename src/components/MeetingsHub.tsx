import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  Gamepad2,
  Lock,
  Play,
  Target,
  Users,
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { AppLocationId, MeetingNumber, ShapeType } from '../types/falakuna';
import { audioEngine } from '../utils/audioEngine';

interface MeetingsHubProps {
  onNavigate: (
    loc: AppLocationId,
    options?: { shape?: ShapeType; meeting?: MeetingNumber; missionId?: string }
  ) => void;
}

interface JourneyStep {
  id: string;
  label: string;
  done: boolean;
  locked: boolean;
  loc: AppLocationId;
  shape?: ShapeType;
  missionId?: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const MeetingsHub: React.FC<MeetingsHubProps> = ({ onNavigate }) => {
  const {
    state,
    teacherConfig,
    isMeetingCompleted,
    isMeetingUnlocked,
    getNextStepRecommendation,
  } = useProgress();

  const nextRec = getNextStepRecommendation();

  const openStep = (
    meeting: MeetingNumber,
    loc: AppLocationId,
    shape?: ShapeType,
    missionId?: string
  ) => {
    audioEngine.playClick();
    onNavigate(loc, { meeting, shape, missionId });
  };

  const getStepsForMeeting = (mNum: MeetingNumber): JourneyStep[] => {
    const unlocked = isMeetingUnlocked(mNum);
    if (mNum === 1) {
      const doneM1 = Boolean(state.completedMissions['misi-1']);
      return [
        {
          id: 'p1-tabung',
          label: '1. Materi & Misi: Tabung (Beduk)',
          done: doneM1,
          locked: !unlocked,
          loc: 'materi',
          shape: 'tabung',
          missionId: 'misi-1',
          icon: Target,
        },
        {
          id: 'p1-lab',
          label: '2. Eksperimen Lab 3D (Opsional)',
          done: state.visitedLocations.includes('lab') && doneM1,
          locked: !unlocked,
          loc: 'lab',
          shape: 'tabung',
          icon: FlaskConical,
        },
      ];
    }

    if (mNum === 2) {
      const doneM2 = Boolean(state.completedMissions['misi-2']);
      const doneM3 = Boolean(state.completedMissions['misi-4']);
      return [
        {
          id: 'p2-bola',
          label: '1. Materi & Misi: Setengah Bola',
          done: doneM2,
          locked: !unlocked,
          loc: 'materi',
          shape: 'setengah_bola',
          missionId: 'misi-2',
          icon: Target,
        },
        {
          id: 'p2-kerucut',
          label: '2. Materi & Misi: Kerucut',
          done: doneM3,
          locked: !unlocked || (teacherConfig.strictSequence && !doneM2),
          loc: 'materi',
          shape: 'kerucut',
          missionId: 'misi-4',
          icon: Target,
        },
      ];
    }

    // Pertemuan 3
    const doneM4 = Boolean(state.completedMissions['misi-3']);
    const doneGroup = Boolean(state.groupWorksheet.savedAt);
    const doneGame = Object.values(state.gameScores).some((s) => s > 0);
    return [
      {
        id: 'p3-gabungan',
        label: '1. Materi & Misi: Bangun Gabungan',
        done: doneM4,
        locked: !unlocked,
        loc: 'materi',
        shape: 'gabungan',
        missionId: 'misi-3',
        icon: Target,
      },
      {
        id: 'p3-group',
        label: '2. Tantangan Kelompok (Musyawarah)',
        done: doneGroup,
        locked: !unlocked,
        loc: 'musyawarah',
        icon: Users,
      },
      {
        id: 'p3-game',
        label: '3. Permainan Gerbang Pengetahuan',
        done: doneGame,
        locked: !unlocked,
        loc: 'gerbang',
        icon: Gamepad2,
      },
    ];
  };

  return (
    <div className="space-y-5">
      {/* Compact Header + Primary Resume CTA */}
      <div className="falakuna-btn-emerald rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-[#FFE066]">
            {state.student.name} · Kelas {state.student.className}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Peta Perjalanan 3 Pertemuan
          </h1>
          <p className="text-xs sm:text-sm text-white/90">
            Selesaikan setiap pertemuan secara berurutan untuk membuka tahap berikutnya.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            openStep(nextRec.meeting, nextRec.location, nextRec.shape, nextRec.missionId)
          }
          className="falakuna-ribbon-gold inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold rounded-full text-[#043927] transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-4 h-4 fill-[#043927]" />
          <span>{nextRec.label}</span>
        </button>
      </div>

      {/* Teacher Global Feedback if any */}
      {teacherConfig.teacherFeedbackForStudent.trim() !== '' && (
        <div className="falakuna-dialogue-box px-4 py-3 rounded-xl text-xs sm:text-sm text-[#0A261C]">
          <strong className="text-[#9A6B06]">Catatan {teacherConfig.teacherName}: </strong>
          {teacherConfig.teacherFeedbackForStudent}
        </div>
      )}

      {/* Visual 3-Step Sequential Journey Stepper */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {([1, 2, 3] as MeetingNumber[]).map((mNum) => {
          const plan = teacherConfig.meetings[mNum];
          const unlocked = isMeetingUnlocked(mNum);
          const completed = isMeetingCompleted(mNum);
          const steps = getStepsForMeeting(mNum);
          const firstOpenStep = steps.find((s) => !s.done && !s.locked) || steps[0];

          return (
            <section
              key={mNum}
              className={`flex flex-col justify-between rounded-2xl border-2 p-5 space-y-4 transition-all ${
                completed
                  ? 'bg-[#EAF8F1] border-[#0D9468] shadow-sm'
                  : unlocked
                    ? 'bg-white border-[#085A3F] shadow-md'
                    : 'bg-[#ECEFF1] border-[#CBD5E1] opacity-85'
              }`}
            >
              <div className="space-y-3.5">
                {/* Top Status Row */}
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#085A3F] border border-[#F2C94C] text-[#FFE066] text-xs font-bold">
                    {plan.title}
                  </span>

                  {completed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#059669]">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Tuntas</span>
                    </span>
                  ) : unlocked ? (
                    <span className="text-xs font-bold text-[#085A3F]">Sedang Berlangsung</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#9A6B06]">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Terkunci</span>
                    </span>
                  )}
                </div>

                {/* Topic */}
                <div>
                  <h2 className="text-xl font-bold text-[#043927]">{plan.topic}</h2>
                  <p className="text-xs sm:text-sm text-[#2B4C40] mt-1">{plan.subtitle}</p>
                </div>

                {/* Ordered Checklist Steps */}
                <div className="space-y-2 pt-1">
                  {steps.map((st) => {
                    const Icon = st.icon;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        disabled={st.locked}
                        onClick={() => openStep(mNum, st.loc, st.shape, st.missionId)}
                        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border text-left text-xs font-semibold transition-colors ${
                          st.locked
                            ? 'bg-[#EFE6D2]/60 border-[#D9CEB8] text-[#354F46]/70 cursor-not-allowed'
                            : st.done
                              ? 'bg-[#EBF3EF] border-[#059669]/40 text-[#043927] hover:bg-[#DCECE4] cursor-pointer'
                              : 'bg-white border-[#D9CEB8] text-[#043927] hover:border-[#065F46] hover:bg-[#FAF7F0] cursor-pointer'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              st.locked
                                ? 'text-[#8E680A]'
                                : st.done
                                  ? 'text-[#059669]'
                                  : 'text-[#065F46]'
                            }`}
                          />
                          <span>{st.label}</span>
                        </span>
                        {st.locked ? (
                          <Lock className="w-3.5 h-3.5 text-[#8E680A] shrink-0" />
                        ) : st.done ? (
                          <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5 text-[#065F46] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Compact Teacher Tip */}
                <p className="text-xs text-[#8E680A] bg-[#FFFBEB] border border-[#F59E0B]/30 rounded-lg px-3 py-2">
                  <strong>Tip Guru:</strong> {plan.teacherNote}
                </p>
              </div>

              {/* Single Primary Action */}
              <div className="pt-2">
                {unlocked ? (
                  <button
                    type="button"
                    onClick={() =>
                      openStep(
                        mNum,
                        firstOpenStep.loc,
                        firstOpenStep.shape,
                        firstOpenStep.missionId
                      )
                    }
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold rounded-full transition-colors cursor-pointer ${
                      completed
                        ? 'bg-white border-2 border-[#085A3F] text-[#043927] hover:bg-[#EAF8F1]'
                        : 'falakuna-btn-emerald text-white'
                    }`}
                  >
                    <span>
                      {completed ? 'Ulangi / Tinjau Pertemuan' : `Mulai ${plan.title}`}
                    </span>
                    <ArrowRight className={`w-4 h-4 ${completed ? 'text-[#085A3F]' : 'text-[#FFE066]'}`} />
                  </button>
                ) : (
                  <div className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl bg-[#E6DEC9] text-[#6B5111]">
                    <Lock className="w-3.5 h-3.5" />
                    <span>
                      {!plan.isUnlocked
                        ? 'Belum dibuka oleh guru'
                        : `Selesaikan Pertemuan ${mNum - 1} dulu`}
                    </span>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

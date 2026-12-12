import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { MeetingNumber, ShapeType } from '../types/falakuna';
import { ControlledMaterialStep, UnifiedMaterialStage } from './UnifiedMaterialStage';
import { GerbangPengetahuan } from './GerbangPengetahuan';
import { RuangMusyawarah } from './RuangMusyawarah';
import { AdventureMap } from './AdventureMap';
import { GaleriIslami } from './GaleriIslami';
import { audioEngine } from '../utils/audioEngine';

interface LinearStepDef {
  id: string;
  title: string;
  kind: 'material' | 'galeri' | 'permainan' | 'peta' | 'musyawarah';
  shape?: ShapeType;
  materialStep?: ControlledMaterialStep;
  requireMissionId?: string;
}

interface PertemuanPageProps {
  meeting: MeetingNumber;
  initialShape?: ShapeType;
  onSelectMeeting: (m: MeetingNumber, shape?: ShapeType) => void;
  onOpenRecap: () => void;
}

export const PertemuanPage: React.FC<PertemuanPageProps> = ({
  meeting,
  onSelectMeeting,
  onOpenRecap,
}) => {
  const {
    state,
    teacherConfig,
    saveMeetingStep,
    isMeetingCompleted,
    isMeetingUnlocked,
  } = useProgress();

  const plan = teacherConfig.meetings[meeting];
  const unlocked = isMeetingUnlocked(meeting);
  const completed = isMeetingCompleted(meeting);

  const steps: LinearStepDef[] = useMemo(() => {
    if (meeting === 1) {
      return [
        {
          id: 'p1-mengenal',
          title: 'Mengenal Tabung & Rumus Inti',
          kind: 'material',
          shape: 'tabung',
          materialStep: 'mengenal',
        },
        {
          id: 'p1-eksplorasi',
          title: 'Eksplorasi Jaring-Jaring & Ukuran 3D',
          kind: 'material',
          shape: 'tabung',
          materialStep: 'eksplorasi',
        },
        {
          id: 'p1-misi',
          title: 'Misi 1: Rahasia Beduk Masjid',
          kind: 'material',
          shape: 'tabung',
          materialStep: 'misi',
          requireMissionId: 'misi-1',
        },
        {
          id: 'p1-minigame',
          title: 'Mini-Game Kalibrasi 3D Tabung',
          kind: 'material',
          shape: 'tabung',
          materialStep: 'minigame',
        },
        {
          id: 'p1-galeri',
          title: 'Galeri Matematika Islami',
          kind: 'galeri',
        },
        {
          id: 'p1-permainan',
          title: 'Arena 6 Permainan Matematika',
          kind: 'permainan',
        },
        {
          id: 'p1-refleksi',
          title: 'Nilai Islam & Penutup Pertemuan 1',
          kind: 'material',
          shape: 'tabung',
          materialStep: 'refleksi',
        },
      ];
    }

    if (meeting === 2) {
      return [
        {
          id: 'p2-bola-mengenal',
          title: 'Mengenal Setengah Bola & Kubah Masjid',
          kind: 'material',
          shape: 'setengah_bola',
          materialStep: 'mengenal',
        },
        {
          id: 'p2-bola-eksplorasi',
          title: 'Eksplorasi 3D Kubah vs Bola Penuh',
          kind: 'material',
          shape: 'setengah_bola',
          materialStep: 'eksplorasi',
        },
        {
          id: 'p2-bola-misi',
          title: 'Misi 2: Misteri Kubah Masjid',
          kind: 'material',
          shape: 'setengah_bola',
          materialStep: 'misi',
          requireMissionId: 'misi-2',
        },
        {
          id: 'p2-kerucut-mengenal',
          title: 'Mengenal Kerucut (Menara & Tudung Saji)',
          kind: 'material',
          shape: 'kerucut',
          materialStep: 'mengenal',
        },
        {
          id: 'p2-kerucut-eksplorasi',
          title: 'Eksplorasi Jaring-Jaring & Pythagoras Kerucut',
          kind: 'material',
          shape: 'kerucut',
          materialStep: 'eksplorasi',
        },
        {
          id: 'p2-kerucut-misi',
          title: 'Misi 3: Tudung Saji & Atap Menara',
          kind: 'material',
          shape: 'kerucut',
          materialStep: 'misi',
          requireMissionId: 'misi-4',
        },
        {
          id: 'p2-minigame',
          title: 'Mini-Game Kalibrasi 3D Kerucut',
          kind: 'material',
          shape: 'kerucut',
          materialStep: 'minigame',
        },
        {
          id: 'p2-permainan',
          title: 'Arena 6 Permainan Matematika',
          kind: 'permainan',
        },
        {
          id: 'p2-refleksi',
          title: 'Nilai Islam & Penutup Pertemuan 2',
          kind: 'material',
          shape: 'kerucut',
          materialStep: 'refleksi',
        },
      ];
    }

    return [
      {
        id: 'p3-mengenal',
        title: 'Mengenal Gabungan Bangun Ruang',
        kind: 'material',
        shape: 'gabungan',
        materialStep: 'mengenal',
      },
      {
        id: 'p3-eksplorasi',
        title: 'Eksplorasi Menara 3D & Bidang Berimpit',
        kind: 'material',
        shape: 'gabungan',
        materialStep: 'eksplorasi',
      },
      {
        id: 'p3-misi',
        title: 'Misi 4: Merancang Menara & Kubah',
        kind: 'material',
        shape: 'gabungan',
        materialStep: 'misi',
        requireMissionId: 'misi-3',
      },
      {
        id: 'p3-peta',
        title: 'Jelajah Peta Kawasan Masjid 3D',
        kind: 'peta',
      },
      {
        id: 'p3-musyawarah',
        title: 'Musyawarah Kelompok (LKPD Proyek)',
        kind: 'musyawarah',
      },
      {
        id: 'p3-permainan',
        title: 'Arena 6 Permainan (Rakit Masjid 3D & Tantangan)',
        kind: 'permainan',
      },
      {
        id: 'p3-refleksi',
        title: 'Nilai Islam & Penutup Seluruh Pertemuan',
        kind: 'material',
        shape: 'gabungan',
        materialStep: 'refleksi',
      },
    ];
  }, [meeting]);

  const savedStepForMeeting = Math.min(
    Math.max(state.meetingStepProgress?.[meeting] ?? 0, 0),
    steps.length - 1
  );

  const [stepIndex, setStepIndex] = useState<number>(savedStepForMeeting);

  useEffect(() => {
    const restored = Math.min(
      Math.max(state.meetingStepProgress?.[meeting] ?? 0, 0),
      steps.length - 1
    );
    setStepIndex(restored);
  }, [meeting, state.student.id]);

  const currentStep = steps[stepIndex] || steps[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;

  const isMissionBlocked = Boolean(
    teacherConfig.strictSequence &&
      currentStep.requireMissionId &&
      !state.completedMissions[currentStep.requireMissionId]
  );

  const progressPct = Math.round(((stepIndex + 1) / steps.length) * 100);

  const handlePrev = () => {
    if (isFirst) return;
    audioEngine.playClick();
    const prevIdx = stepIndex - 1;
    setStepIndex(prevIdx);
    saveMeetingStep(meeting, prevIdx);
  };

  const handleNext = () => {
    if (isMissionBlocked) return;
    audioEngine.playClick();
    if (!isLast) {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      saveMeetingStep(meeting, nextIdx);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // End of Pertemuan
    if (meeting === 1) {
      onSelectMeeting(2, 'setengah_bola');
    } else if (meeting === 2) {
      onSelectMeeting(3, 'gabungan');
    } else {
      onOpenRecap();
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-xl mx-auto py-10">
        <div className="falakuna-dialogue-box rounded-2xl p-6 sm:p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#085A3F] border-2 border-[#F2C94C] text-[#FFE066] flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-[#043927]">{plan.title} Masih Terkunci</h1>
          <p className="text-sm font-bold text-[#2B4C40]">
            {!plan.isUnlocked
              ? 'Pertemuan ini belum dibuka oleh guru pengampu.'
              : `Tuntaskan seluruh misi pada Pertemuan ${meeting - 1} terlebih dahulu agar kamu siap melanjutkan ke ${plan.title}.`}
          </p>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onSelectMeeting((meeting - 1) as MeetingNumber);
            }}
            className="falakuna-btn-emerald inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold text-white cursor-pointer"
          >
            <span>Kembali ke Pertemuan {meeting - 1}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* SINGLE CLEAN PROGRESS HEADER (NO COMPETING SUB-TABS) */}
      <div className="falakuna-btn-emerald rounded-2xl p-4 sm:p-5 space-y-3 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-0.5 rounded-full bg-[#FFE066] text-[#043927] text-xs font-bold">
                {plan.title}
              </span>
              {completed && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0D9468] text-white text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Pertemuan Tuntas</span>
                </span>
              )}
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-white">{currentStep.title}</h1>
            <p className="text-xs text-white/85">{plan.learningGoal}</p>
          </div>

          <div className="bg-[#03291C]/80 border border-[#F2C94C]/60 rounded-xl px-4 py-2 text-right shrink-0">
            <p className="text-[11px] font-bold text-[#FFE066]">
              Bagian {stepIndex + 1} dari {steps.length}
            </p>
            <p className="text-sm font-bold text-white">{progressPct}% Perjalanan</p>
          </div>
        </div>

        {/* Visual Sequential Progress Bar */}
        <div className="h-2.5 w-full rounded-full bg-[#03291C] border border-[#F2C94C]/40 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#F2C94C] to-[#FFE066] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Optional Teacher Feedback Banner */}
      {teacherConfig.teacherFeedbackForStudent.trim() !== '' && (
        <div className="falakuna-dialogue-box px-4 py-2.5 rounded-xl text-xs text-[#0A261C]">
          <strong className="text-[#9A6B06]">Catatan {teacherConfig.teacherName}: </strong>
          {teacherConfig.teacherFeedbackForStudent}
        </div>
      )}

      {/* SINGLE FOCUSED CONTENT AREA */}
      <div>
        {currentStep.kind === 'material' && currentStep.shape && (
          <UnifiedMaterialStage
            key={currentStep.shape}
            embedded
            shape={currentStep.shape}
            controlledStep={currentStep.materialStep}
            onSelectShape={() => {}}
            onNavigate={() => {}}
          />
        )}

        {currentStep.kind === 'galeri' && <GaleriIslami />}

        {currentStep.kind === 'permainan' && (
          <GerbangPengetahuan embedded onOpenRecap={onOpenRecap} />
        )}

        {currentStep.kind === 'peta' && (
          <AdventureMap embedded onNavigate={() => {}} />
        )}

        {currentStep.kind === 'musyawarah' && <RuangMusyawarah />}
      </div>

      {/* SINGLE UNIFIED BOTTOM NAVIGATION BAR (SEBELUMNYA / SELANJUTNYA SAJA) */}
      <div className="falakuna-dialogue-box rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <button
          type="button"
          disabled={isFirst}
          onClick={handlePrev}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors ${
            isFirst
              ? 'bg-[#E2E8F0] text-[#94A3B8] border border-[#CBD5E1] cursor-not-allowed'
              : 'falakuna-btn-emerald text-white cursor-pointer'
          }`}
        >
          <ArrowLeft className="w-4 h-4 text-[#FFE066]" />
          <span>Sebelumnya</span>
        </button>

        <div className="text-center text-xs font-bold text-[#043927]">
          {isMissionBlocked ? (
            <span className="text-[#9A6B06]">
              Selesaikan seluruh langkah misi di atas agar tombol Selanjutnya aktif
            </span>
          ) : (
            <span>
              Langkah {stepIndex + 1} / {steps.length} · Klik &ldquo;Selanjutnya&rdquo; jika siap
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={isMissionBlocked}
          onClick={handleNext}
          className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors ${
            isMissionBlocked
              ? 'bg-[#E2E8F0] text-[#64748B] border border-[#CBD5E1] cursor-not-allowed'
              : 'falakuna-ribbon-gold text-[#043927] cursor-pointer shadow-sm'
          }`}
        >
          <span>
            {isLast
              ? meeting === 1
                ? 'Lanjut ke Pertemuan 2'
                : meeting === 2
                  ? 'Lanjut ke Pertemuan 3'
                  : 'Lihat Rekap & Lencana Saya'
              : 'Selanjutnya'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

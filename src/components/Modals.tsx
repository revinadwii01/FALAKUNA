import React from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  Drum,
  Lock,
  MousePointerClick,
  Music,
  RotateCcw,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { BADGES } from '../data/islamicContent';
import { useProgress } from '../context/ProgressContext';
import { audioEngine } from '../utils/audioEngine';

interface ModalWrapperProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({
  title,
  subtitle,
  onClose,
  children,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#043927]/75"
    role="dialog"
    aria-modal="true"
  >
    <div className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-[#FFFDF7] border-2 border-[#F2C94C] rounded-2xl shadow-2xl overflow-hidden">
      <div className="flex items-start justify-between gap-4 px-6 py-4 bg-gradient-to-b from-[#085A3F] to-[#043927] border-b-2 border-[#F2C94C] text-white">
        <div>
          <h2 className="text-xl font-bold text-[#FFE066]">{title}</h2>
          {subtitle && <p className="text-xs text-white/90 mt-0.5">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onClose();
          }}
          className="p-2 rounded-lg text-white hover:bg-white/15 transition-colors cursor-pointer"
          aria-label="Tutup jendela"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-6 overflow-y-auto space-y-5">{children}</div>
    </div>
  </div>
);

export const HelpModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <ModalWrapper
    title="Panduan Singkat Petualangan"
    subtitle="Ikuti 4 langkah mudah ini agar perjalanan belajarmu terarah"
    onClose={onClose}
  >
    <div className="space-y-4">
      {/* Step-by-step Visual Flow */}
      <div className="space-y-2.5">
        {[
          {
            num: '1',
            icon: Compass,
            title: 'Masuk dengan Nama & Kelas',
            desc: 'Progres misi dan poinmu otomatis tersimpan. Saat masuk lagi, tinggal klik Lanjutkan!',
          },
          {
            num: '2',
            icon: Lock,
            title: 'Selesaikan Pertemuan Secara Berurutan',
            desc: 'Tuntaskan Pertemuan 1 (Tabung) → membuka Pertemuan 2 (½ Bola & Kerucut) → membuka Pertemuan 3 (Gabungan & Musyawarah).',
          },
          {
            num: '3',
            icon: MousePointerClick,
            title: 'Amati 3D lalu Kerjakan Misi',
            desc: 'Putar objek 3D dengan jari/mouse, buka jaring-jaringnya, lalu klik bagian objek untuk menjawab misi.',
          },
          {
            num: '4',
            icon: Trophy,
            title: 'Kumpulkan Lencana & Rekap Nilai',
            desc: 'Semua hasil misi, lembar kelompok, dan permainan otomatis masuk ke Rekap Guru.',
          },
        ].map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#FDFBF7] border border-[#D9CEB8]"
            >
              <div className="w-8 h-8 rounded-lg bg-[#043927] text-[#D4AF37] font-display font-bold text-sm flex items-center justify-center shrink-0">
                {step.num}
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-[#043927] flex items-center gap-1.5">
                  <Icon className="w-4 h-4 text-[#065F46]" />
                  <span>{step.title}</span>
                </p>
                <p className="text-xs text-[#354F46] mt-0.5 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Compact 3D Controls Strip */}
      <div className="p-3.5 rounded-xl bg-[#EBF3EF] border border-[#065F46]/25 flex flex-wrap items-center justify-between gap-2 text-xs text-[#043927]">
        <span className="font-bold">Kontrol 3D:</span>
        <span>• Geser layar = Putar 360°</span>
        <span>• Scroll / Cubit = Zoom</span>
        <span>• Klik objek = Pilih bagian</span>
      </div>
    </div>
  </ModalWrapper>
);

export const AudioModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, updateAudioSettings } = useProgress();
  const { audio } = state;

  return (
    <ModalWrapper
      title="Pengaturan Suara & Narasi"
      subtitle="Atur efek suara, musik lembut, dan narasi pemandu"
      onClose={onClose}
    >
      <div className="space-y-3">
        <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#FDFBF7] border border-[#D9CEB8] cursor-pointer">
          <div className="flex items-center gap-3">
            <Drum className="w-5 h-5 text-[#065F46]" />
            <div>
              <p className="text-sm font-semibold text-[#043927]">Efek Suara Interaktif</p>
              <p className="text-xs text-[#354F46]">Ketukan tombol, beduk 3D, dan nada sukses.</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={audio.soundEffects}
            onChange={(e) => {
              updateAudioSettings({ soundEffects: e.target.checked });
              if (e.target.checked) audioEngine.playSuccess();
            }}
            className="w-5 h-5 accent-[#065F46]"
          />
        </label>

        <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#FDFBF7] border border-[#D9CEB8] cursor-pointer">
          <div className="flex items-center gap-3">
            <Music className="w-5 h-5 text-[#C59B27]" />
            <div>
              <p className="text-sm font-semibold text-[#043927]">Musik Latar Lembut</p>
              <p className="text-xs text-[#354F46]">Alunan instrumen lembut bernuansa Islami.</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={audio.backgroundMusic}
            onChange={(e) => updateAudioSettings({ backgroundMusic: e.target.checked })}
            className="w-5 h-5 accent-[#065F46]"
          />
        </label>

        <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#FDFBF7] border border-[#D9CEB8] cursor-pointer">
          <div className="flex items-center gap-3">
            <Volume2 className="w-5 h-5 text-[#065F46]" />
            <div>
              <p className="text-sm font-semibold text-[#043927]">Narasi Suara Pemandu</p>
              <p className="text-xs text-[#354F46]">Sapaan Rayyan & Nadia dalam bahasa Indonesia.</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={audio.voiceNarration}
            onChange={(e) => updateAudioSettings({ voiceNarration: e.target.checked })}
            className="w-5 h-5 accent-[#065F46]"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => audioEngine.playBeduk()}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#065F46] text-[#FAF7F0] hover:bg-[#043927] transition-colors cursor-pointer"
        >
          Uji Suara Beduk
        </button>
        <button
          type="button"
          onClick={() =>
            audioEngine.speak(
              'Bismillah, mari belajar Bangun Ruang Sisi Lengkung bersama Falakuna.',
              true
            )
          }
          className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#D9CEB8] text-[#043927] hover:bg-[#F3EDE0] transition-colors cursor-pointer"
        >
          Uji Narasi Suara
        </button>
      </div>
    </ModalWrapper>
  );
};

export const AchievementsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, effectiveMissions, teacherConfig, resetProgress } = useProgress();
  const completedMissionCount = Object.keys(state.completedMissions).length;
  const totalGameScore = Object.values(state.gameScores).reduce((a, b) => a + b, 0);

  return (
    <ModalWrapper
      title="Rekap Hasil & Lencana"
      subtitle={`${state.student.name} · Kelas ${state.student.className} · ${teacherConfig.schoolName}`}
      onClose={onClose}
    >
      {teacherConfig.teacherFeedbackForStudent.trim() && (
        <div className="p-3.5 rounded-xl bg-[#FEF9E7] border border-[#C59B27]/50 text-xs text-[#0E221B]">
          <span className="font-bold text-[#8E680A]">Catatan Guru ({teacherConfig.teacherName}): </span>
          {teacherConfig.teacherFeedbackForStudent}
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-[#043927] text-[#FAF7F0]">
          <p className="text-xs text-[#D4AF37]">Total Poin</p>
          <p className="font-display text-2xl font-bold tabular-nums mt-0.5">{state.points}</p>
        </div>
        <div className="p-3.5 rounded-xl bg-[#FDFBF7] border border-[#D9CEB8]">
          <p className="text-xs text-[#354F46]">Misi Selesai</p>
          <p className="font-display text-2xl font-bold text-[#043927] tabular-nums mt-0.5">
            {completedMissionCount} / {effectiveMissions.length}
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-[#FDFBF7] border border-[#D9CEB8]">
          <p className="text-xs text-[#354F46]">Skor Permainan</p>
          <p className="font-display text-2xl font-bold text-[#043927] tabular-nums mt-0.5">
            {totalGameScore}
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-[#FDFBF7] border border-[#D9CEB8]">
          <p className="text-xs text-[#354F46]">Lencana Diraih</p>
          <p className="font-display text-2xl font-bold text-[#043927] tabular-nums mt-0.5">
            {state.unlockedBadges.length} / {BADGES.length}
          </p>
        </div>
      </div>

      {/* Badges List */}
      <div>
        <h3 className="text-sm font-semibold text-[#043927] mb-3">Daftar Lencana Pencapaian</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {BADGES.map((badge) => {
            const unlocked = state.unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`p-3.5 rounded-xl border transition-colors ${
                  unlocked
                    ? 'bg-[#EBF3EF] border-[#065F46]/40'
                    : 'bg-[#F3EDE0]/60 border-[#D9CEB8] opacity-70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Award
                      className={`w-4 h-4 shrink-0 ${
                        unlocked ? 'text-[#C59B27]' : 'text-[#354F46]'
                      }`}
                    />
                    <span className="text-sm font-semibold text-[#043927]">{badge.title}</span>
                  </div>
                  {unlocked && <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />}
                </div>
                <p className="text-xs text-[#354F46] mt-1">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-[#D9CEB8]">
        <p className="text-xs text-[#354F46]">Progres tersimpan otomatis untuk akun siswa ini.</p>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            resetProgress();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D9CEB8] text-[#354F46] hover:text-[#0E221B] hover:bg-[#F3EDE0] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Progres Siswa Ini</span>
        </button>
      </div>
    </ModalWrapper>
  );
};

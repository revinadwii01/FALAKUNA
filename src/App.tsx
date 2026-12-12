import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Boxes,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Cylinder,
  GraduationCap,
  HelpCircle,
  Lock,
  Menu,
  Star,
  UserCheck,
  Volume2,
  X,
} from 'lucide-react';
import { ProgressProvider, useProgress } from './context/ProgressContext';
import { AppLocationId, MeetingNumber, ShapeType } from './types/falakuna';
import { OpeningScreen } from './components/OpeningScreen';
import { PertemuanPage } from './components/PertemuanPage';
import { TeacherPortal } from './components/TeacherPortal';
import { AchievementsModal, AudioModal, HelpModal } from './components/Modals';
import { audioEngine } from './utils/audioEngine';

const MEETING_NAV: {
  meeting: MeetingNumber;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    meeting: 1,
    label: 'Pertemuan 1',
    subtitle: 'Tabung · Beduk Masjid',
    icon: Cylinder,
  },
  {
    meeting: 2,
    label: 'Pertemuan 2',
    subtitle: '½ Bola & Kerucut',
    icon: CircleDot,
  },
  {
    meeting: 3,
    label: 'Pertemuan 3',
    subtitle: 'Gabungan & Kelompok',
    icon: Boxes,
  },
];

const FalakunaShell: React.FC = () => {
  const {
    state,
    teacherConfig,
    setActiveMeeting,
    isMeetingCompleted,
    isMeetingUnlocked,
    getNextStepRecommendation,
  } = useProgress();

  const [screen, setScreen] = useState<'pembuka' | 'pertemuan' | 'guru'>('pembuka');
  const [selectedMeeting, setSelectedMeeting] = useState<MeetingNumber>(() => {
    return getNextStepRecommendation().meeting;
  });
  const [preferredShape, setPreferredShape] = useState<ShapeType | undefined>(undefined);
  const [modal, setModal] = useState<'help' | 'audio' | 'recap' | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const openMeeting = (m: MeetingNumber, shape?: ShapeType) => {
    audioEngine.playClick();
    setSelectedMeeting(m);
    setActiveMeeting(m);
    setPreferredShape(shape);
    setScreen('pertemuan');
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeTarget = (
    loc: AppLocationId,
    options?: { shape?: ShapeType; meeting?: MeetingNumber }
  ) => {
    if (loc === 'guru') {
      setScreen('guru');
      return;
    }
    const targetMeeting = options?.meeting || getNextStepRecommendation().meeting;
    openMeeting(targetMeeting, options?.shape);
  };

  if (screen === 'pembuka') {
    return (
      <div className="min-h-screen bg-[#BFE3FA] text-[#0A261C]">
        <OpeningScreen
          onResumeTarget={handleResumeTarget}
          onOpenMeetings={() => openMeeting(getNextStepRecommendation().meeting)}
          onOpenTeacher={() => {
            audioEngine.playClick();
            setScreen('guru');
          }}
          onOpenHelp={() => setModal('help')}
          onOpenAudio={() => setModal('audio')}
          onOpenRecap={() => setModal('recap')}
        />
        {modal === 'help' && <HelpModal onClose={() => setModal(null)} />}
        {modal === 'audio' && <AudioModal onClose={() => setModal(null)} />}
        {modal === 'recap' && <AchievementsModal onClose={() => setModal(null)} />}
      </div>
    );
  }

  const currentBreadcrumb =
    screen === 'guru'
      ? 'Portal Guru'
      : `${teacherConfig.meetings[selectedMeeting].title}: ${teacherConfig.meetings[selectedMeeting].topic}`;

  const completedMeetingsCount = ([1, 2, 3] as MeetingNumber[]).filter((m) =>
    isMeetingCompleted(m)
  ).length;

  const SidebarContent = (
    <div className="h-full flex flex-col justify-between bg-gradient-to-b from-[#085A3F] via-[#05442F] to-[#03291C] text-white border-r-2 border-[#D4A12A] select-none">
      {/* Top Brand Header */}
      <div className="p-4 space-y-5 overflow-y-auto flex-1">
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            setScreen('pembuka');
            setMobileSidebarOpen(false);
          }}
          className="w-full flex items-center gap-2.5 text-left pb-3.5 border-b border-[#F2C94C]/35 cursor-pointer group"
          title="Kembali ke Halaman Depan"
        >
          <div className="w-10 h-10 rounded-xl bg-[#043927] border border-[#F2C94C] flex items-center justify-center shrink-0">
            <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
              <path
                d="M18 6 C12 10 10 15 10 19 L26 19 C26 15 24 10 18 6 Z"
                fill="#FFE066"
              />
              <rect x="6" y="20" width="24" height="9" rx="1" fill="#FFE066" />
              <rect x="15" y="22" width="6" height="7" rx="3" fill="#043927" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-lg font-black tracking-wide text-[#FFE066] group-hover:text-white leading-none">
              FALAKUNA
            </p>
            <p className="text-[10px] font-bold text-white/85 leading-tight mt-1">
              Bangun Ruang Sisi Lengkung
            </p>
          </div>
        </button>

        {/* ONLY 3 MAIN PAGES: Pertemuan 1, Pertemuan 2, Pertemuan 3 */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFE484]/85">
              Daftar Pertemuan
            </p>
            <span className="text-[10px] font-bold text-[#6EE7B7]">
              {completedMeetingsCount}/3 Tuntas
            </span>
          </div>

          {MEETING_NAV.map((item) => {
            const Icon = item.icon;
            const unlocked = isMeetingUnlocked(item.meeting);
            const done = isMeetingCompleted(item.meeting);
            const active = screen === 'pertemuan' && selectedMeeting === item.meeting;
            const customTopic = teacherConfig.meetings[item.meeting].topic;

            return (
              <button
                key={item.meeting}
                type="button"
                onClick={() => openMeeting(item.meeting)}
                className={`w-full flex items-center justify-between gap-2.5 p-3 rounded-2xl text-left transition-all cursor-pointer ${
                  active
                    ? 'falakuna-dialogue-box text-[#043927] shadow-md'
                    : unlocked
                      ? 'bg-[#043927]/55 border border-[#F2C94C]/30 text-white hover:bg-white/10'
                      : 'bg-[#03291C]/50 border border-white/10 text-white/55 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-[#085A3F] text-[#FFE066]'
                        : unlocked
                          ? 'bg-[#085A3F]/80 text-[#FFE066]'
                          : 'bg-[#03291C] text-white/40'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-tight">{item.label}</p>
                    <p
                      className={`text-[11px] truncate mt-0.5 ${
                        active ? 'text-[#085A3F] font-bold' : 'text-white/75'
                      }`}
                    >
                      {customTopic || item.subtitle}
                    </p>
                  </div>
                </div>

                {!unlocked ? (
                  <Lock className="w-4 h-4 text-[#F2C94C]/70 shrink-0" />
                ) : done ? (
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-[#0D9468]' : 'text-[#6EE7B7]'
                    }`}
                  />
                ) : active ? (
                  <ChevronRight className="w-4 h-4 text-[#085A3F] shrink-0" />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Minimal Companion Utilities (Recap & Teacher Mode) */}
        <div className="border-t border-[#F2C94C]/25 pt-4 space-y-1.5">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setModal('recap');
              setMobileSidebarOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold text-white/95 hover:bg-white/10 cursor-pointer"
          >
            <Award className="w-4 h-4 text-[#FFE066] shrink-0" />
            <span>Pencapaian & Lencana</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setScreen('guru');
              setMobileSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold cursor-pointer ${
              screen === 'guru'
                ? 'falakuna-ribbon-gold text-[#043927]'
                : 'text-white/90 hover:bg-white/10'
            }`}
          >
            <GraduationCap
              className={`w-4 h-4 shrink-0 ${
                screen === 'guru' ? 'text-[#043927]' : 'text-[#FFE066]'
              }`}
            />
            <span>Mode & Rekap Guru</span>
          </button>
        </div>
      </div>

      {/* Bottom Hadith Quote */}
      <div className="p-3.5 border-t border-[#F2C94C]/30 bg-[#043927]/75">
        <div className="rounded-xl border border-[#F2C94C]/40 bg-[#03291C]/80 p-3 text-center space-y-1">
          <BookOpen className="w-4 h-4 text-[#FFE066] mx-auto" />
          <p className="text-[11px] font-bold text-[#FFE484] leading-snug">
            &ldquo;Sesungguhnya Allah mencintai orang yang berilmu.&rdquo;
          </p>
          <p className="text-[10px] font-bold text-white/75">(HR. Ibnu Majah)</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F8FA] text-[#0A261C]">
      {/* Desktop Persistent Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen z-30 no-print">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex no-print">
          <div className="w-72 max-w-[85vw] h-full shadow-2xl relative">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute top-3 right-3 p-1.5 rounded-lg bg-[#043927] text-white border border-[#F2C94C]"
              aria-label="Tutup menu"
            >
              <X className="w-4 h-4" />
            </button>
            {SidebarContent}
          </div>
          <div
            className="flex-1 bg-black/45"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Right Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Emerald Bar */}
        <header className="sticky top-0 z-20 h-[62px] bg-gradient-to-r from-[#085A3F] via-[#05442F] to-[#085A3F] text-white border-b-2 border-[#F2C94C] px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4 shadow-md no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#043927] border border-[#F2C94C]/60 text-[#FFE066] cursor-pointer shrink-0"
              aria-label="Buka navigasi"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#043927]/85 border border-[#F2C94C]/45 text-xs font-bold min-w-0 truncate">
              <span className="hidden sm:inline text-[#FFE484] whitespace-nowrap">
                FALAKUNA
              </span>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-[#F2C94C] shrink-0" />
              <span className="text-[#FFE066] truncate">{currentBreadcrumb}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setModal('recap');
              }}
              className="falakuna-ribbon-gold inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-[#043927] whitespace-nowrap shrink-0 cursor-pointer"
              title="Lihat Pencapaian & Poin"
            >
              <Star className="w-3.5 h-3.5 fill-[#043927]" />
              <span className="tabular-nums">{state.points}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setScreen('pembuka');
              }}
              className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#043927]/90 border border-[#F2C94C]/60 text-left hover:bg-[#043927] cursor-pointer shrink-0"
              title="Kembali ke beranda atau ganti akun siswa"
            >
              <span className="w-6 h-6 rounded-full bg-[#FFE066] text-[#043927] flex items-center justify-center shrink-0">
                <UserCheck className="w-3.5 h-3.5" />
              </span>
              <span className="hidden sm:block leading-tight">
                <span className="block text-[11px] font-bold text-white max-w-[110px] truncate">
                  {state.student.name}
                </span>
                <span className="block text-[10px] font-bold text-[#FFE066]">
                  Level {Math.max(1, Math.min(5, Math.floor(state.points / 200) + 1))} ·{' '}
                  {state.student.className}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setModal('audio');
              }}
              className="p-2 rounded-lg bg-[#043927]/70 border border-[#F2C94C]/40 text-[#FFE066] hover:bg-[#043927] cursor-pointer"
              aria-label="Pengaturan suara"
              title="Pengaturan Suara"
            >
              <Volume2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setModal('help');
              }}
              className="p-2 rounded-lg bg-[#043927]/70 border border-[#F2C94C]/40 text-white hover:bg-[#043927] cursor-pointer"
              aria-label="Petunjuk"
              title="Petunjuk Singkat"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Content: Strictly Pertemuan 1, Pertemuan 2, Pertemuan 3 (or Teacher Mode) */}
        <main className="flex-1 bg-gradient-to-b from-[#CBE9FA]/45 via-[#F4F8FA] to-[#FFFDF7] px-3 sm:px-6 py-4 sm:py-5">
          <div className="max-w-7xl mx-auto">
            {screen === 'pertemuan' && (
              <PertemuanPage
                meeting={selectedMeeting}
                initialShape={preferredShape}
                onSelectMeeting={openMeeting}
                onOpenRecap={() => setModal('recap')}
              />
            )}
            {screen === 'guru' && <TeacherPortal />}
          </div>
        </main>
      </div>

      {/* Global Modals */}
      {modal === 'help' && <HelpModal onClose={() => setModal(null)} />}
      {modal === 'audio' && <AudioModal onClose={() => setModal(null)} />}
      {modal === 'recap' && <AchievementsModal onClose={() => setModal(null)} />}
    </div>
  );
};

export default function App() {
  return (
    <ProgressProvider>
      <FalakunaShell />
    </ProgressProvider>
  );
}

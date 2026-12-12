import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Boxes,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Compass,
  Cylinder,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Images,
  Lock,
  Menu,
  Sliders,
  Star,
  Target,
  Triangle,
  UserCheck,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { ProgressProvider, useProgress } from './context/ProgressContext';
import { AppLocationId, MeetingNumber, ShapeType } from './types/falakuna';
import { OpeningScreen } from './components/OpeningScreen';
import { UnifiedMaterialStage } from './components/UnifiedMaterialStage';
import { GaleriIslami } from './components/GaleriIslami';
import { AdventureMap } from './components/AdventureMap';
import { MeetingsHub } from './components/MeetingsHub';
import { HalamanMasjid } from './components/HalamanMasjid';
import { TamanIlmuMissions } from './components/TamanIlmuMissions';
import { GeometryLab } from './components/GeometryLab';
import { RuangMusyawarah } from './components/RuangMusyawarah';
import { GerbangPengetahuan } from './components/GerbangPengetahuan';
import { TeacherPortal } from './components/TeacherPortal';
import { AchievementsModal, AudioModal, HelpModal } from './components/Modals';
import { audioEngine } from './utils/audioEngine';

const TOPIC_LINKS: {
  shape: ShapeType;
  label: string;
  missionId: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { shape: 'tabung', label: 'Tabung', missionId: 'misi-1', icon: Cylinder },
  { shape: 'setengah_bola', label: 'Bola & ½ Bola', missionId: 'misi-2', icon: CircleDot },
  { shape: 'kerucut', label: 'Kerucut', missionId: 'misi-4', icon: Triangle },
  { shape: 'gabungan', label: 'Gabungan Bangun Ruang', missionId: 'misi-3', icon: Boxes },
];

const SECONDARY_LINKS: {
  id: AppLocationId;
  label: string;
  requiresP3?: boolean;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'peta', label: 'Peta Dunia 3D', icon: Compass },
  { id: 'gerbang', label: 'Permainan', badge: '6 Game', icon: Gamepad2 },
  { id: 'taman', label: 'Misi Mandiri', icon: Target },
  { id: 'musyawarah', label: 'Tantangan Kelompok', requiresP3: true, icon: Users },
  { id: 'galeri', label: 'Galeri', icon: Images },
  { id: 'pertemuan', label: '3 Pertemuan', icon: CalendarDays },
  { id: 'lab', label: 'Lab 3D Penuh', icon: Sliders },
  { id: 'guru', label: 'Mode & Rekap Guru', icon: GraduationCap },
];

const SHAPE_BREADCRUMB: Record<ShapeType, string> = {
  tabung: 'Tabung',
  setengah_bola: 'Setengah Bola & Bola',
  kerucut: 'Kerucut',
  gabungan: 'Gabungan Bangun Ruang',
};

const LOCATION_BREADCRUMB: Record<AppLocationId, string> = {
  pembuka: 'Beranda',
  materi: 'Materi Terstruktur',
  pertemuan: 'Peta 3 Pertemuan',
  peta: 'Peta Dunia 3D',
  masjid: 'Halaman Masjid',
  taman: 'Misi Mandiri',
  lab: 'Lab 3D Penuh',
  musyawarah: 'Tantangan Kelompok',
  gerbang: 'Permainan',
  galeri: 'Galeri Islami',
  guru: 'Mode & Rekap Guru',
};

const FalakunaShell: React.FC = () => {
  const {
    state,
    markLocationVisited,
    setActiveMeeting,
    isMeetingUnlocked,
    isShapeUnlocked,
    getNextStepRecommendation,
  } = useProgress();

  const [location, setLocation] = useState<AppLocationId>('pembuka');
  const [activeShape, setActiveShape] = useState<ShapeType>(() => {
    return getNextStepRecommendation().shape || 'tabung';
  });
  const [preferredMissionId, setPreferredMissionId] = useState<string | undefined>(undefined);
  const [modal, setModal] = useState<'help' | 'audio' | 'recap' | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const navigateTo = (
    loc: AppLocationId,
    options?: { shape?: ShapeType; meeting?: MeetingNumber; missionId?: string }
  ) => {
    audioEngine.playClick();
    if (options?.shape) setActiveShape(options.shape);
    if (options?.meeting) setActiveMeeting(options.meeting);
    if (options?.missionId) setPreferredMissionId(options.missionId);
    setLocation(loc);
    setMobileSidebarOpen(false);
    markLocationVisited(loc);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTopic = (shape: ShapeType) => {
    if (!isShapeUnlocked(shape)) {
      audioEngine.playError();
      return;
    }
    const meetingMap: Record<ShapeType, MeetingNumber> = {
      tabung: 1,
      setengah_bola: 2,
      kerucut: 2,
      gabungan: 3,
    };
    navigateTo('materi', { shape, meeting: meetingMap[shape] });
  };

  useEffect(() => {
    if (location !== 'pembuka') {
      markLocationVisited(location);
    }
  }, [location]);

  if (location === 'pembuka') {
    return (
      <div className="min-h-screen bg-[#BFE3FA] text-[#0A261C]">
        <OpeningScreen
          onResumeTarget={(loc, opts) => navigateTo(loc, opts)}
          onOpenMeetings={() => navigateTo('pertemuan')}
          onOpenTeacher={() => navigateTo('guru')}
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

  const p3Locked = !isMeetingUnlocked(3);
  const currentTitle =
    location === 'materi' ? SHAPE_BREADCRUMB[activeShape] : LOCATION_BREADCRUMB[location];
  const isFullViewportCanvas = location === 'peta' || location === 'lab';

  const SidebarContent = (
    <div className="h-full flex flex-col justify-between bg-gradient-to-b from-[#085A3F] via-[#05442F] to-[#03291C] text-white border-r-2 border-[#D4A12A] select-none">
      {/* Top Brand Header */}
      <div className="p-4 space-y-4 overflow-y-auto flex-1">
        <button
          type="button"
          onClick={() => navigateTo('pembuka')}
          className="w-full flex items-center gap-2.5 text-left pb-3 border-b border-[#F2C94C]/35 cursor-pointer group"
          title="Kembali ke Halaman Masuk"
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
              Petualangan Menjelajahi Dunia Matematika dalam Perspektif Islam
            </p>
          </div>
        </button>

        {/* Ordered 4 Topics */}
        <div className="space-y-1.5">
          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#FFE484]/80">
            Materi Bangun Ruang
          </p>
          {TOPIC_LINKS.map((item) => {
            const Icon = item.icon;
            const unlocked = isShapeUnlocked(item.shape);
            const active = location === 'materi' && activeShape === item.shape;
            const done = Boolean(state.completedMissions[item.missionId]);

            return (
              <button
                key={item.shape}
                type="button"
                disabled={!unlocked}
                onClick={() => handleSelectTopic(item.shape)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs font-bold transition-all ${
                  active
                    ? 'falakuna-dialogue-box text-[#043927] shadow-md cursor-pointer'
                    : unlocked
                      ? 'text-white/95 hover:bg-white/10 cursor-pointer'
                      : 'text-white/45 cursor-not-allowed'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-[#085A3F] text-[#FFE066]'
                        : unlocked
                          ? 'bg-[#043927]/80 text-[#FFE066]'
                          : 'bg-[#043927]/40 text-white/40'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>

                {!unlocked ? (
                  <Lock className="w-3.5 h-3.5 text-[#F2C94C]/70 shrink-0" />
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

        <div className="border-t border-[#F2C94C]/25 pt-3 space-y-1">
          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#FFE484]/80 mb-1">
            Jelajah & Tantangan
          </p>
          {SECONDARY_LINKS.map((item) => {
            const Icon = item.icon;
            const locked = Boolean(item.requiresP3 && p3Locked);
            const active = location === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'falakuna-ribbon-gold text-[#043927]'
                    : locked
                      ? 'text-white/55 hover:bg-white/5'
                      : 'text-white/95 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-[#043927]' : 'text-[#FFE066]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {locked ? (
                  <Lock className="w-3 h-3 text-[#FFE066]/80 shrink-0" />
                ) : item.badge ? (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                      active ? 'bg-[#043927] text-[#FFE066]' : 'bg-[#FFE066] text-[#043927]'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setModal('recap');
              setMobileSidebarOpen(false);
            }}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs font-bold text-white/95 hover:bg-white/10 cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Award className="w-4 h-4 text-[#FFE066] shrink-0" />
              <span>Pencapaian</span>
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Hadith Quote Badge matching Reference Image 2 */}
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

      {/* Right Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Emerald Breadcrumb & Student Status Bar */}
        <header className="sticky top-0 z-20 h-[62px] bg-gradient-to-r from-[#085A3F] via-[#05442F] to-[#085A3F] text-white border-b-2 border-[#F2C94C] px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4 shadow-md no-print">
          {/* Left: Hamburger + Breadcrumb Pill */}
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
                Eksplorasi Matematika
              </span>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-[#F2C94C] shrink-0" />
              <span className="hidden md:inline text-white/90 whitespace-nowrap">
                Bangun Ruang Sisi Lengkung
              </span>
              <ChevronRight className="hidden md:inline w-3.5 h-3.5 text-[#F2C94C] shrink-0" />
              <span className="text-[#FFE066] truncate">{currentTitle}</span>
            </div>
          </div>

          {/* Right: Coin Points Pill, Student Pill, Sound, Help */}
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
              onClick={() => navigateTo('pembuka')}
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

        {/* Ordered Inner Content Area */}
        <main
          className={`flex-1 bg-gradient-to-b from-[#CBE9FA]/45 via-[#F4F8FA] to-[#FFFDF7] ${
            isFullViewportCanvas ? '' : 'px-3 sm:px-6 py-4 sm:py-5'
          }`}
        >
          <div className={isFullViewportCanvas ? 'h-full' : 'max-w-7xl mx-auto'}>
            {location === 'materi' && (
              <UnifiedMaterialStage
                shape={activeShape}
                onSelectShape={handleSelectTopic}
                onNavigate={navigateTo}
              />
            )}
            {location === 'galeri' && <GaleriIslami />}
            {location === 'pertemuan' && <MeetingsHub onNavigate={navigateTo} />}
            {location === 'peta' && <AdventureMap onNavigate={(l) => navigateTo(l)} />}
            {location === 'masjid' && (
              <HalamanMasjid initialShape={activeShape} onNavigate={navigateTo} />
            )}
            {location === 'taman' && (
              <TamanIlmuMissions
                initialMissionId={preferredMissionId}
                onNavigate={navigateTo}
              />
            )}
            {location === 'lab' && <GeometryLab initialShape={activeShape} />}
            {location === 'musyawarah' && (
              <RuangMusyawarah onGoToMeetings={() => navigateTo('pertemuan')} />
            )}
            {location === 'gerbang' && (
              <GerbangPengetahuan
                onOpenRecap={() => setModal('recap')}
                onGoToMeetings={() => navigateTo('pertemuan')}
              />
            )}
            {location === 'guru' && <TeacherPortal />}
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

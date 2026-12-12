import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Play,
  Sliders,
  Trophy,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'motion/react';
import { MosqueWorld3D } from '../three/MosqueWorld3D';
import { GUIDE_ASSETS } from '../data/islamicContent';
import { useProgress } from '../context/ProgressContext';
import { AppLocationId, MeetingNumber, ShapeType } from '../types/falakuna';
import { audioEngine } from '../utils/audioEngine';

interface OpeningScreenProps {
  onResumeTarget: (
    loc: AppLocationId,
    options?: { shape?: ShapeType; meeting?: MeetingNumber; missionId?: string }
  ) => void;
  onOpenMeetings: () => void;
  onOpenTeacher: () => void;
  onOpenHelp: () => void;
  onOpenAudio: () => void;
  onOpenRecap: () => void;
}

export const OpeningScreen: React.FC<OpeningScreenProps> = ({
  onResumeTarget,
  onOpenMeetings,
  onOpenTeacher,
  onOpenHelp,
  onOpenAudio,
  onOpenRecap,
}) => {
  const {
    state,
    isLoggedIn,
    allStudents,
    teacherConfig,
    effectiveMissions,
    loginStudent,
    switchStudent,
    logoutStudent,
    updateAudioSettings,
    getNextStepRecommendation,
  } = useProgress();

  const [nameInput, setNameInput] = useState(isLoggedIn ? state.student.name : '');
  const [classInput, setClassInput] = useState(isLoggedIn ? state.student.className : 'IX-A');
  const [switchingAccount, setSwitchingAccount] = useState(!isLoggedIn);
  const [formError, setFormError] = useState<string | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const [activeDialogueIdx, setActiveDialogueIdx] = useState(0);

  const nextRec = getNextStepRecommendation();
  const completedCount = Object.keys(state.completedMissions).length;

  const dialogues = [
    {
      guide: GUIDE_ASSETS.nadia,
      text: 'Assalamu’alaikum, teman-teman! Ayo jelajahi dunia matematika yang penuh keajaiban bersama kami di FALAKUNA!',
    },
    {
      guide: GUIDE_ASSETS.rayyan,
      text: 'Selesaikan Pertemuan 1 dulu untuk membuka Pertemuan 2 dan Pertemuan 3. Progresmu otomatis tersimpan!',
    },
  ];
  const currentDialogue = dialogues[activeDialogueIdx % dialogues.length];

  const triggerTransition = (cb: () => void, greetingName: string) => {
    audioEngine.playSuccess();
    audioEngine.speak(
      `Assalamualaikum ${greetingName}. Selamat datang di Falakuna, petualangan matematika dalam perspektif Islam!`
    );
    setTransitioning(true);
    window.setTimeout(cb, 420);
  };

  const handleStartAdventure = () => {
    if (isLoggedIn && !switchingAccount) {
      triggerTransition(() => {
        onResumeTarget(nextRec.location, {
          meeting: nextRec.meeting,
          shape: nextRec.shape,
          missionId: nextRec.missionId,
        });
      }, state.student.name);
      return;
    }

    if (!nameInput.trim()) {
      setFormError('Isi nama lengkapmu terlebih dahulu untuk mulai & menyimpan progres.');
      return;
    }
    setFormError(null);
    const loadedState = loginStudent(nameInput.trim(), classInput.trim() || 'IX-A');
    const loadedNext = getNextStepRecommendation(loadedState);
    const hasSaved =
      loadedState.points > 0 || Object.keys(loadedState.completedMissions).length > 0;

    triggerTransition(() => {
      if (hasSaved) {
        onResumeTarget('pertemuan', {
          meeting: loadedNext.meeting,
          shape: loadedNext.shape,
          missionId: loadedNext.missionId,
        });
      } else {
        onResumeTarget('pertemuan', { meeting: 1, shape: 'tabung' });
      }
    }, loadedState.student.name);
  };

  const handleQuickPickStudent = (studentId: string) => {
    const picked = allStudents.find((s) => s.student.id === studentId);
    if (!picked) return;
    switchStudent(studentId);
    const pickedNext = getNextStepRecommendation(picked);
    triggerTransition(() => {
      onResumeTarget(pickedNext.location, {
        meeting: pickedNext.meeting,
        shape: pickedNext.shape,
        missionId: pickedNext.missionId,
      });
    }, picked.student.name);
  };

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-[#BFE3FA]">
      {/* Live 3D Mosque Environment */}
      <div className="absolute inset-0 z-0">
        <MosqueWorld3D mode="hero" />
      </div>

      {/* Clear bright daylight gradient overlay + subtle glowing wireframe shapes */}
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(164,214,248,0.45) 0%, rgba(250,247,240,0.18) 52%, rgba(255,252,242,0.65) 100%)',
        }}
      />

      {/* Subtle Floating Wireframe Geometry Icons matching reference aesthetic */}
      <svg
        viewBox="0 0 1200 600"
        className="absolute inset-0 z-10 w-full h-full pointer-events-none opacity-65 hidden md:block"
        aria-hidden="true"
      >
        {/* Left Wireframe Cylinder */}
        <g transform="translate(150, 145)" stroke="#FFFFFF" strokeWidth="1.8" fill="none">
          <ellipse cx="40" cy="14" rx="34" ry="11" />
          <ellipse cx="40" cy="88" rx="34" ry="11" />
          <line x1="6" y1="14" x2="6" y2="88" />
          <line x1="74" y1="14" x2="74" y2="88" />
        </g>
        {/* Left-Center Wireframe Cone */}
        <g transform="translate(310, 255)" stroke="#FFFFFF" strokeWidth="1.6" fill="none">
          <ellipse cx="32" cy="64" rx="26" ry="9" />
          <line x1="32" y1="4" x2="6" y2="64" />
          <line x1="32" y1="4" x2="58" y2="64" />
        </g>
        {/* Right Wireframe Sphere */}
        <g transform="translate(865, 195)" stroke="#FFFFFF" strokeWidth="1.6" fill="none">
          <circle cx="46" cy="46" r="42" />
          <ellipse cx="46" cy="46" rx="42" ry="15" />
          <ellipse cx="46" cy="46" rx="18" ry="42" />
        </g>
      </svg>

      {/* Main Content Layer */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: transitioning ? 0 : 1, scale: transitioning ? 1.02 : 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 min-h-screen flex flex-col justify-between max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-6 pointer-events-none"
      >
        {/* TOP BAR: Left Ornate Identity Badge + Right Circular Action Icons */}
        <header className="flex flex-wrap items-start justify-between gap-3 pointer-events-auto">
          {/* Top-Left Ornate Badge */}
          <div className="falakuna-btn-emerald rounded-2xl px-3.5 py-2 flex items-center gap-2.5 max-w-xs sm:max-w-sm">
            <div className="w-9 h-9 rounded-xl bg-[#043927] border border-[#F2C94C] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
                <path
                  d="M18 6 C12 10 10 15 10 19 L26 19 C26 15 24 10 18 6 Z"
                  fill="#F2C94C"
                />
                <rect x="6" y="20" width="24" height="9" rx="1" fill="#F2C94C" />
                <rect x="15" y="22" width="6" height="7" rx="3" fill="#043927" />
              </svg>
            </div>
            <p className="text-[11px] sm:text-xs font-bold text-white leading-tight">
              Media Pembelajaran Matematika Terintegrasi Nilai-Nilai Islam untuk Kelas IX SMP
            </p>
          </div>

          {/* Top-Right Circular Audio & Teacher Mode Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                updateAudioSettings({ soundEffects: !state.audio.soundEffects });
              }}
              className="falakuna-btn-emerald w-10 h-10 rounded-full flex items-center justify-center text-[#FFE484] cursor-pointer"
              title={state.audio.soundEffects ? 'Matikan Efek Suara' : 'Aktifkan Efek Suara'}
              aria-label="Toggle Suara"
            >
              {state.audio.soundEffects ? (
                <Volume2 className="w-5 h-5" />
              ) : (
                <VolumeX className="w-5 h-5 text-white/70" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onOpenTeacher();
              }}
              className="falakuna-btn-emerald inline-flex items-center gap-1.5 px-3.5 h-10 rounded-full text-xs font-bold text-[#FFE484] cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Mode & Rekap Guru</span>
            </button>
          </div>
        </header>

        {/* CENTER HERO CREST & BUTTON STACK (Symmetric Focal Point) */}
        <main className="my-auto py-3 flex flex-col items-center text-center pointer-events-auto">
          {/* Crescent & Star Crown */}
          <div className="relative flex flex-col items-center">
            <div className="w-12 h-12 -mb-3 z-10 flex items-center justify-center">
              <svg viewBox="0 0 48 48" className="w-11 h-11 drop-shadow-md" aria-hidden="true">
                <path
                  d="M27 6 A16 16 0 1 0 41 30 A13 13 0 1 1 27 6 Z"
                  fill="#FFD859"
                  stroke="#9A6B06"
                  strokeWidth="1.5"
                />
                <polygon
                  points="32,12 34,17 39,17 35,20 36,25 32,22 28,25 29,20 25,17 30,17"
                  fill="#FFF3B0"
                />
              </svg>
            </div>

            {/* Ornate FALAKUNA Crest Plaque */}
            <div className="falakuna-btn-emerald rounded-3xl px-8 sm:px-14 pt-5 pb-4 shadow-2xl">
              <h1
                className="text-4xl sm:text-6xl font-black tracking-wide text-[#FFE066]"
                style={{
                  textShadow: '0 3px 0 #7C5100, 0 6px 14px rgba(0,0,0,0.45)',
                }}
              >
                FALAKUNA
              </h1>
            </div>

            {/* Gold Subtitle Ribbon */}
            <div className="falakuna-ribbon-gold -mt-2.5 px-6 sm:px-10 py-1.5 rounded-xl max-w-xl">
              <p className="text-xs sm:text-sm font-bold text-[#043927]">
                {teacherConfig.welcomeBannerTitle}
              </p>
            </div>
          </div>

          {/* Compact Student Login / Saved Progress Card */}
          <div className="w-full max-w-lg mt-4">
            {isLoggedIn && !switchingAccount ? (
              <div className="falakuna-dialogue-box rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-left">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#085A3F] border border-[#F2C94C] text-[#FFE484] flex items-center justify-center shrink-0">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#043927]">
                      {state.student.name} ({state.student.className}) ·{' '}
                      <span className="text-[#085A3F]">Pertemuan {state.activeMeeting}</span>
                    </p>
                    <p className="text-[11px] font-bold text-[#8E680A]">
                      {completedCount}/{effectiveMissions.length} Misi · {state.points} Poin Tersimpan
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    logoutStudent();
                    setNameInput('');
                    setSwitchingAccount(true);
                  }}
                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white border border-[#D4A12A] text-[#043927] hover:bg-[#FFF8E7] cursor-pointer"
                >
                  Ganti Siswa
                </button>
              </div>
            ) : (
              <div className="falakuna-dialogue-box rounded-2xl p-3.5 space-y-2.5 text-left">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      setFormError(null);
                    }}
                    placeholder="Nama Lengkap Siswa"
                    className="sm:col-span-2 px-3 py-2 text-xs sm:text-sm font-bold rounded-xl border-2 border-[#D4A12A]/70 bg-white text-[#043927] focus:outline-none focus:border-[#085A3F]"
                  />
                  <input
                    type="text"
                    value={classInput}
                    onChange={(e) => setClassInput(e.target.value)}
                    placeholder="Kelas (IX-A)"
                    className="px-3 py-2 text-xs sm:text-sm font-bold rounded-xl border-2 border-[#D4A12A]/70 bg-white text-[#043927] focus:outline-none focus:border-[#085A3F]"
                  />
                </div>
                {formError && <p className="text-xs font-bold text-red-700">{formError}</p>}
                {allStudents.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] font-bold text-[#043927] flex items-center gap-1 mr-1">
                      <Users className="w-3.5 h-3.5 text-[#085A3F]" />
                      Lanjutkan:
                    </span>
                    {allStudents.slice(0, 4).map((acc) => (
                      <button
                        key={acc.student.id}
                        type="button"
                        onClick={() => handleQuickPickStudent(acc.student.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg bg-white border border-[#085A3F]/30 text-[#043927] hover:bg-[#E6F4EE] cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3 text-[#0D9468]" />
                        <span>
                          {acc.student.name} ({acc.student.className})
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* PRIMARY ORNATE BUTTON: MULAI PETUALANGAN */}
          <div className="mt-4">
            <button
              type="button"
              onClick={handleStartAdventure}
              className="falakuna-btn-emerald inline-flex items-center gap-3 px-7 sm:px-10 py-3 sm:py-3.5 rounded-full text-base sm:text-xl font-bold text-white tracking-wide transition-transform active:scale-95 cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full bg-[#FFE066] text-[#043927] flex items-center justify-center shadow-inner">
                <Play className="w-4 h-4 fill-[#043927] ml-0.5" />
              </span>
              <span>
                {isLoggedIn && !switchingAccount ? 'LANJUTKAN PETUALANGAN' : 'MULAI PETUALANGAN'}
              </span>
            </button>
          </div>

          {/* SECONDARY 3 ORNATE BUTTONS ROW (PETUNJUK · PENGATURAN SUARA · PRESTASI) */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onOpenHelp();
              }}
              className="falakuna-btn-emerald inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-bold text-white cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#FFE066]" />
              <span>PETUNJUK</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onOpenAudio();
              }}
              className="falakuna-btn-emerald inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-bold text-white cursor-pointer"
            >
              <Sliders className="w-4 h-4 text-[#FFE066]" />
              <span>PENGATURAN SUARA</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onOpenRecap();
              }}
              className="falakuna-btn-emerald inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-bold text-white cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-[#FFE066]" />
              <span>PRESTASI</span>
            </button>
          </div>
        </main>

        {/* BOTTOM ROW: Student Character Avatars + Center Dialogue Bar + Right Quote Badge */}
        <footer className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end pointer-events-auto">
          {/* Left Student Avatar Portrait (Rayyan) */}
          <div className="hidden lg:flex lg:col-span-2 items-end justify-start">
            <div className="w-24 h-24 rounded-2xl border-2 border-[#F2C94C] overflow-hidden shadow-lg bg-[#085A3F]">
              <img
                src={GUIDE_ASSETS.rayyan.avatar}
                alt="Rayyan"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Center Ornate Dialogue Box matching image */}
          <div className="lg:col-span-7">
            <div className="falakuna-dialogue-box rounded-2xl p-3 flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-full border-2 border-[#D4A12A] overflow-hidden shrink-0 bg-[#E6F4EE]">
                <img
                  src={currentDialogue.guide.avatar}
                  alt={currentDialogue.guide.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="inline-block px-3 py-0.5 rounded-md bg-[#085A3F] text-[#FFE484] text-xs font-bold mb-1">
                  {currentDialogue.guide.name}
                </span>
                <p className="text-xs sm:text-sm font-bold text-[#0A261C] leading-snug">
                  {currentDialogue.text}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setActiveDialogueIdx((i) => i + 1);
                }}
                className="w-9 h-9 rounded-full bg-[#085A3F] border border-[#F2C94C] text-[#FFE484] flex items-center justify-center shrink-0 hover:bg-[#043927] cursor-pointer"
                title="Lihat pesan pemandu berikutnya"
                aria-label="Pesan berikutnya"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Ornate Mosque Quote Badge matching bottom-right of image */}
          <div className="lg:col-span-3 flex justify-end">
            <div className="falakuna-btn-emerald rounded-2xl px-4 py-3 text-center max-w-xs w-full">
              <p className="text-xs font-bold text-[#FFE484] leading-snug">
                &ldquo;Ilmu adalah cahaya, dan matematika adalah kunci untuk memahaminya.&rdquo;
              </p>
            </div>
          </div>
        </footer>
      </motion.div>
    </div>
  );
};

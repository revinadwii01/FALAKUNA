import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppLocationId,
  AudioSettings,
  EditableSpeedQuestion,
  GroupWorksheetData,
  MeetingNumber,
  MissionData,
  ProgressState,
  ShapeStageProgress,
  ShapeType,
  StudentProfile,
  TeacherConfig,
} from '../types/falakuna';
import { DEFAULT_MEETINGS } from '../data/meetingsData';
import { MISSIONS_DATA } from '../data/missionsData';
import { SPEED_MATH_BANK, SpeedMathQuestion } from '../data/mathContent';
import { audioEngine } from '../utils/audioEngine';

const LEGACY_STORAGE_KEY = 'falakuna_progress_v1';
const STUDENTS_STORAGE_KEY = 'falakuna_students_v1';
const ACTIVE_STUDENT_KEY = 'falakuna_active_student_v1';
const TEACHER_STORAGE_KEY = 'falakuna_teacher_config_v1';

export function makeStudentId(name: string, className: string): string {
  const cleanName = name.trim().toLowerCase().replace(/\s+/g, '_');
  const cleanClass = className.trim().toLowerCase().replace(/\s+/g, '_');
  return `${cleanName || 'siswa'}__${cleanClass || 'ix'}`;
}

const DEFAULT_WORKSHEET: GroupWorksheetData = {
  groupName: 'Kelompok Al-Khawarizmi',
  className: 'IX-A',
  members: [
    { name: 'Siswa 1', role: 'Ketua & Koordinator Amanah' },
    { name: 'Siswa 2', role: 'Pengamat Objek 3D' },
    { name: 'Siswa 3', role: 'Pencatat Rumus & Unsur' },
    { name: 'Siswa 4', role: 'Juru Hitung & Verifikator' },
  ],
  selectedObjects: ['Beduk Masjid (Tabung)', 'Kubah Utama (Setengah Bola)'],
  observations: [
    {
      id: 'obs-1',
      objectName: 'Beduk Serambi Masjid',
      shapeName: 'Tabung',
      elementsFound: 'Alas & tutup lingkaran (r = 35 cm), selimut panjang t = 100 cm',
      formulaUsed: 'L = 2πr(r + t), V = πr²t',
      calculationResult: 'L = 29.700 cm², V = 385.000 cm³',
    },
  ],
  conclusion: '',
  islamicReflection: '',
};

const DEFAULT_SHAPE_STAGES: Record<ShapeType, ShapeStageProgress> = {
  tabung: { mengenal: false, eksplorasi: false, tantangan: false, refleksi: false },
  setengah_bola: { mengenal: false, eksplorasi: false, tantangan: false, refleksi: false },
  kerucut: { mengenal: false, eksplorasi: false, tantangan: false, refleksi: false },
  gabungan: { mengenal: false, eksplorasi: false, tantangan: false, refleksi: false },
};

function createFreshStudentState(name: string, className: string): ProgressState {
  const cleanName = name.trim() || 'Siswa Kelas IX';
  const cleanClass = className.trim() || 'IX-A';
  return {
    student: {
      id: makeStudentId(cleanName, cleanClass),
      name: cleanName,
      className: cleanClass,
    },
    points: 0,
    visitedLocations: [],
    exploredShapes: [],
    shapeStages: {
      tabung: { ...DEFAULT_SHAPE_STAGES.tabung },
      setengah_bola: { ...DEFAULT_SHAPE_STAGES.setengah_bola },
      kerucut: { ...DEFAULT_SHAPE_STAGES.kerucut },
      gabungan: { ...DEFAULT_SHAPE_STAGES.gabungan },
    },
    completedMissions: {},
    missionProgress: {},
    gameScores: {},
    unlockedBadges: [],
    groupWorksheet: {
      ...DEFAULT_WORKSHEET,
      className: cleanClass,
    },
    audio: {
      soundEffects: true,
      backgroundMusic: false,
      voiceNarration: true,
    },
    activeMeeting: 1,
    meetingStepProgress: { 1: 0, 2: 0, 3: 0 },
    lastLocation: 'pertemuan',
    lastUpdatedAt: new Date().toISOString(),
  };
}

function hydrateStudentState(raw: Partial<ProgressState>, fallbackId?: string): ProgressState {
  const baseName = raw.student?.name || 'Siswa Kelas IX';
  const baseClass = raw.student?.className || 'IX-A';
  const id = raw.student?.id || fallbackId || makeStudentId(baseName, baseClass);
  const fresh = createFreshStudentState(baseName, baseClass);
  return {
    ...fresh,
    ...raw,
    student: {
      id,
      name: baseName,
      className: baseClass,
    },
    exploredShapes: Array.isArray(raw.exploredShapes) ? raw.exploredShapes : [],
    shapeStages: {
      tabung: { ...DEFAULT_SHAPE_STAGES.tabung, ...(raw.shapeStages?.tabung || {}) },
      setengah_bola: {
        ...DEFAULT_SHAPE_STAGES.setengah_bola,
        ...(raw.shapeStages?.setengah_bola || {}),
      },
      kerucut: { ...DEFAULT_SHAPE_STAGES.kerucut, ...(raw.shapeStages?.kerucut || {}) },
      gabungan: { ...DEFAULT_SHAPE_STAGES.gabungan, ...(raw.shapeStages?.gabungan || {}) },
    },
    missionProgress: raw.missionProgress || {},
    completedMissions: raw.completedMissions || {},
    gameScores: raw.gameScores || {},
    unlockedBadges: Array.isArray(raw.unlockedBadges) ? raw.unlockedBadges : [],
    visitedLocations: Array.isArray(raw.visitedLocations) ? raw.visitedLocations : [],
    audio: { ...fresh.audio, ...(raw.audio || {}) },
    groupWorksheet: {
      ...DEFAULT_WORKSHEET,
      ...(raw.groupWorksheet || {}),
    },
    activeMeeting:
      raw.activeMeeting === 1 || raw.activeMeeting === 2 || raw.activeMeeting === 3
        ? raw.activeMeeting
        : 1,
    meetingStepProgress: {
      1: raw.meetingStepProgress?.[1] ?? 0,
      2: raw.meetingStepProgress?.[2] ?? 0,
      3: raw.meetingStepProgress?.[3] ?? 0,
    },
    lastLocation: raw.lastLocation || 'pertemuan',
    lastUpdatedAt: raw.lastUpdatedAt || new Date().toISOString(),
  };
}

const DEFAULT_TEACHER_CONFIG: TeacherConfig = {
  teacherName: 'Guru Matematika SMP',
  schoolName: 'SMP Islam Terpadu / Negeri',
  welcomeBannerTitle: 'Jelajah Dunia Geometri dalam Perspektif Islam',
  welcomeBannerMessage:
    'Selesaikan tiap pertemuan secara bertahap. Progres belajarmu tersimpan otomatis!',
  teacherPin: '1234',
  teacherFeedbackForStudent: '',
  strictSequence: true,
  meetings: DEFAULT_MEETINGS,
  missionOverrides: {},
  customSpeedQuestions: [],
};

export interface NextStepRecommendation {
  meeting: MeetingNumber;
  location: AppLocationId;
  shape?: ShapeType;
  missionId?: string;
  label: string;
}

interface ProgressContextValue {
  state: ProgressState;
  isLoggedIn: boolean;
  allStudents: ProgressState[];
  teacherConfig: TeacherConfig;
  effectiveMissions: MissionData[];
  effectiveSpeedQuestions: SpeedMathQuestion[];
  loginStudent: (name: string, className: string) => ProgressState;
  switchStudent: (studentId: string) => void;
  logoutStudent: () => void;
  updateStudentProfile: (profile: Partial<StudentProfile>) => void;
  setActiveMeeting: (m: MeetingNumber) => void;
  saveMeetingStep: (m: MeetingNumber, stepIdx: number) => void;
  setLastLocation: (loc: AppLocationId) => void;
  markLocationVisited: (loc: AppLocationId) => void;
  markShapeExplored: (shape: ShapeType) => void;
  markShapeStage: (shape: ShapeType, stage: keyof ShapeStageProgress) => void;
  saveMissionStepProgress: (
    missionId: string,
    stepIdx: number,
    completedStepIds: string[]
  ) => void;
  completeMission: (missionId: string, score: number, badgeId: string) => void;
  recordGameScore: (gameId: string, score: number) => void;
  unlockBadge: (badgeId: string) => void;
  saveGroupWorksheet: (worksheet: GroupWorksheetData) => void;
  updateAudioSettings: (audio: Partial<AudioSettings>) => void;
  updateTeacherConfig: (partial: Partial<TeacherConfig>) => void;
  resetTeacherConfig: () => void;
  resetProgress: () => void;
  isMeetingCompleted: (m: MeetingNumber) => boolean;
  isMeetingUnlocked: (m: MeetingNumber) => boolean;
  isShapeUnlocked: (shape: ShapeType) => boolean;
  isMissionUnlocked: (mission: MissionData) => boolean;
  getNextStepRecommendation: (targetState?: ProgressState) => NextStepRecommendation;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [studentsMap, setStudentsMap] = useState<Record<string, ProgressState>>(() => {
    try {
      const rawMap = localStorage.getItem(STUDENTS_STORAGE_KEY);
      const parsedMap: Record<string, ProgressState> = rawMap ? JSON.parse(rawMap) : {};
      const hydrated: Record<string, ProgressState> = {};
      Object.entries(parsedMap).forEach(([k, val]) => {
        hydrated[k] = hydrateStudentState(val, k);
      });

      // Migrate legacy single-user storage if map is empty
      if (Object.keys(hydrated).length === 0) {
        const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacyRaw) {
          const legacyParsed = JSON.parse(legacyRaw) as Partial<ProgressState>;
          if (legacyParsed.points || Object.keys(legacyParsed.completedMissions || {}).length > 0) {
            const migrated = hydrateStudentState(legacyParsed);
            hydrated[migrated.student.id] = migrated;
          }
        }
      }
      return hydrated;
    } catch {
      return {};
    }
  });

  const [activeStudentId, setActiveStudentId] = useState<string | null>(() => {
    try {
      const savedId = localStorage.getItem(ACTIVE_STUDENT_KEY);
      if (savedId) return savedId;
      return null;
    } catch {
      return null;
    }
  });

  const [teacherConfig, setTeacherConfig] = useState<TeacherConfig>(() => {
    try {
      const raw = localStorage.getItem(TEACHER_STORAGE_KEY);
      if (!raw) return DEFAULT_TEACHER_CONFIG;
      const parsed = JSON.parse(raw) as Partial<TeacherConfig>;
      return {
        ...DEFAULT_TEACHER_CONFIG,
        ...parsed,
        strictSequence: parsed.strictSequence ?? true,
        meetings: {
          1: { ...DEFAULT_MEETINGS[1], ...(parsed.meetings?.[1] || {}) },
          2: { ...DEFAULT_MEETINGS[2], ...(parsed.meetings?.[2] || {}) },
          3: { ...DEFAULT_MEETINGS[3], ...(parsed.meetings?.[3] || {}) },
        },
        missionOverrides: parsed.missionOverrides || {},
        customSpeedQuestions: parsed.customSpeedQuestions || [],
      };
    } catch {
      return DEFAULT_TEACHER_CONFIG;
    }
  });

  const fallbackGuestState = useMemo(
    () => createFreshStudentState('Siswa Kelas IX', 'IX-A'),
    []
  );

  const isLoggedIn = Boolean(activeStudentId && studentsMap[activeStudentId]);
  const state: ProgressState =
    (activeStudentId && studentsMap[activeStudentId]) || fallbackGuestState;

  useEffect(() => {
    try {
      localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(studentsMap));
    } catch {
      // Ignore quota errors
    }
  }, [studentsMap]);

  useEffect(() => {
    try {
      if (activeStudentId) {
        localStorage.setItem(ACTIVE_STUDENT_KEY, activeStudentId);
      } else {
        localStorage.removeItem(ACTIVE_STUDENT_KEY);
      }
    } catch {
      // Ignore
    }
  }, [activeStudentId]);

  useEffect(() => {
    audioEngine.updateSettings(state.audio);
  }, [state.audio]);

  useEffect(() => {
    try {
      localStorage.setItem(TEACHER_STORAGE_KEY, JSON.stringify(teacherConfig));
    } catch {
      // Ignore quota errors
    }
  }, [teacherConfig]);

  const effectiveMissions = useMemo(() => {
    return MISSIONS_DATA.map((m) => {
      const ov = teacherConfig.missionOverrides[m.id];
      if (!ov) return m;
      return {
        ...m,
        title: ov.title ?? m.title,
        story: ov.story ?? m.story,
        points: ov.points ?? m.points,
        steps: m.steps.map((s) => ({
          ...s,
          prompt: ov.stepPrompts?.[s.id] ?? s.prompt,
          correctAnswer: ov.stepAnswers?.[s.id] ?? s.correctAnswer,
          hint: ov.stepHints?.[s.id] ?? s.hint,
        })),
      };
    });
  }, [teacherConfig.missionOverrides]);

  const effectiveSpeedQuestions = useMemo(() => {
    const custom: SpeedMathQuestion[] = teacherConfig.customSpeedQuestions.map(
      (q: EditableSpeedQuestion) => ({
        id: q.id,
        meeting: q.meeting,
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      })
    );
    return [...SPEED_MATH_BANK, ...custom];
  }, [teacherConfig.customSpeedQuestions]);

  const updateCurrentStudent = (updater: (prev: ProgressState) => ProgressState) => {
    const targetId = activeStudentId || fallbackGuestState.student.id;
    setStudentsMap((prevMap) => {
      const existing = prevMap[targetId] || fallbackGuestState;
      const updated = updater(existing);
      if (updated === existing) return prevMap;
      return {
        ...prevMap,
        [targetId]: {
          ...updated,
          lastUpdatedAt: new Date().toISOString(),
        },
      };
    });
    if (!activeStudentId) {
      setActiveStudentId(targetId);
    }
  };

  const loginStudent = (name: string, className: string): ProgressState => {
    const cleanName = name.trim() || 'Siswa Kelas IX';
    const cleanClass = className.trim() || 'IX-A';
    const id = makeStudentId(cleanName, cleanClass);
    const existing = studentsMap[id];
    if (existing) {
      const refreshed: ProgressState = {
        ...existing,
        student: { id, name: cleanName, className: cleanClass },
        lastUpdatedAt: new Date().toISOString(),
      };
      setStudentsMap((prev) => ({ ...prev, [id]: refreshed }));
      setActiveStudentId(id);
      return refreshed;
    }
    const created = createFreshStudentState(cleanName, cleanClass);
    setStudentsMap((prev) => ({ ...prev, [id]: created }));
    setActiveStudentId(id);
    return created;
  };

  const switchStudent = (studentId: string) => {
    if (studentsMap[studentId]) {
      setActiveStudentId(studentId);
    }
  };

  const logoutStudent = () => {
    setActiveStudentId(null);
  };

  const updateStudentProfile = (profile: Partial<StudentProfile>) => {
    updateCurrentStudent((prev) => ({
      ...prev,
      student: { ...prev.student, ...profile },
    }));
  };

  const setActiveMeeting = (m: MeetingNumber) => {
    updateCurrentStudent((prev) => ({ ...prev, activeMeeting: m }));
  };

  const setLastLocation = (loc: AppLocationId) => {
    if (loc === 'pembuka' || loc === 'guru') return;
    updateCurrentStudent((prev) => ({ ...prev, lastLocation: loc }));
  };

  const markLocationVisited = (loc: AppLocationId) => {
    if (loc === 'pembuka' || loc === 'peta' || loc === 'guru' || loc === 'pertemuan' || loc === 'galeri')
      return;
    updateCurrentStudent((prev) => {
      const already = prev.visitedLocations.includes(loc);
      const nextVisited = already
        ? prev.visitedLocations
        : [...prev.visitedLocations, loc];
      const nextBadges = [...prev.unlockedBadges];
      const bonus = already ? 0 : 25;

      if ((loc === 'masjid' || loc === 'materi') && !nextBadges.includes('penjelajah_masjid')) {
        nextBadges.push('penjelajah_masjid');
      }
      if (loc === 'lab' && !nextBadges.includes('peneliti_lab')) {
        nextBadges.push('peneliti_lab');
      }

      if (already && bonus === 0 && prev.lastLocation === loc) return prev;
      return {
        ...prev,
        points: prev.points + bonus,
        visitedLocations: nextVisited,
        unlockedBadges: nextBadges,
        lastLocation: loc,
      };
    });
  };

  const markShapeExplored = (shape: ShapeType) => {
    updateCurrentStudent((prev) => {
      const curStage = prev.shapeStages[shape];
      if (prev.exploredShapes.includes(shape) && curStage.mengenal) return prev;
      return {
        ...prev,
        points: prev.points + (prev.exploredShapes.includes(shape) ? 0 : 15),
        exploredShapes: prev.exploredShapes.includes(shape)
          ? prev.exploredShapes
          : [...prev.exploredShapes, shape],
        shapeStages: {
          ...prev.shapeStages,
          [shape]: { ...curStage, mengenal: true },
        },
      };
    });
  };

  const markShapeStage = (shape: ShapeType, stage: keyof ShapeStageProgress) => {
    updateCurrentStudent((prev) => {
      const cur = prev.shapeStages[shape];
      if (cur[stage]) return prev;
      const bonus = stage === 'refleksi' ? 20 : 10;
      return {
        ...prev,
        points: prev.points + bonus,
        shapeStages: {
          ...prev.shapeStages,
          [shape]: { ...cur, [stage]: true },
        },
      };
    });
  };

  const saveMeetingStep = (m: MeetingNumber, stepIdx: number) => {
    updateCurrentStudent((prev) => {
      if ((prev.meetingStepProgress?.[m] ?? 0) === stepIdx) return prev;
      return {
        ...prev,
        meetingStepProgress: {
          1: prev.meetingStepProgress?.[1] ?? 0,
          2: prev.meetingStepProgress?.[2] ?? 0,
          3: prev.meetingStepProgress?.[3] ?? 0,
          [m]: stepIdx,
        },
      };
    });
  };

  const saveMissionStepProgress = (
    missionId: string,
    stepIdx: number,
    completedStepIds: string[]
  ) => {
    updateCurrentStudent((prev) => ({
      ...prev,
      missionProgress: {
        ...prev.missionProgress,
        [missionId]: {
          stepIdx,
          completedStepIds,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  };

  const completeMission = (missionId: string, score: number, badgeId: string) => {
    updateCurrentStudent((prev) => {
      const prevBest = prev.completedMissions[missionId]?.score || 0;
      const deltaPoints = Math.max(0, score - prevBest);
      const nextBadges = prev.unlockedBadges.includes(badgeId)
        ? prev.unlockedBadges
        : [...prev.unlockedBadges, badgeId];

      const nextCompleted = {
        ...prev.completedMissions,
        [missionId]: {
          score: Math.max(prevBest, score),
          completedAt: new Date().toISOString(),
        },
      };

      // Auto-advance activeMeeting when a meeting becomes complete
      let nextMeeting = prev.activeMeeting;
      if (missionId === 'misi-1' && nextMeeting < 2) {
        nextMeeting = 2;
      } else if (nextCompleted['misi-2'] && nextCompleted['misi-4'] && nextMeeting < 3) {
        nextMeeting = 3;
      }

      const shapeMap: Record<string, ShapeType> = {
        'misi-1': 'tabung',
        'misi-2': 'setengah_bola',
        'misi-4': 'kerucut',
        'misi-3': 'gabungan',
      };
      const shapeKey = shapeMap[missionId];
      const nextStages = shapeKey
        ? {
            ...prev.shapeStages,
            [shapeKey]: {
              ...prev.shapeStages[shapeKey],
              mengenal: true,
              eksplorasi: true,
              tantangan: true,
            },
          }
        : prev.shapeStages;

      return {
        ...prev,
        points: prev.points + deltaPoints,
        activeMeeting: nextMeeting,
        shapeStages: nextStages,
        completedMissions: nextCompleted,
        unlockedBadges: nextBadges,
      };
    });
  };

  const recordGameScore = (gameId: string, score: number) => {
    updateCurrentStudent((prev) => {
      const prevBest = prev.gameScores[gameId] || 0;
      const deltaPoints = Math.max(0, score - prevBest);
      const nextBadges = prev.unlockedBadges.includes('juara_permainan')
        ? prev.unlockedBadges
        : score > 0
          ? [...prev.unlockedBadges, 'juara_permainan']
          : prev.unlockedBadges;

      return {
        ...prev,
        points: prev.points + deltaPoints,
        gameScores: {
          ...prev.gameScores,
          [gameId]: Math.max(prevBest, score),
        },
        unlockedBadges: nextBadges,
      };
    });
  };

  const unlockBadge = (badgeId: string) => {
    updateCurrentStudent((prev) => {
      if (prev.unlockedBadges.includes(badgeId)) return prev;
      return {
        ...prev,
        points: prev.points + 50,
        unlockedBadges: [...prev.unlockedBadges, badgeId],
      };
    });
  };

  const saveGroupWorksheet = (worksheet: GroupWorksheetData) => {
    updateCurrentStudent((prev) => {
      const hasBadge = prev.unlockedBadges.includes('sahabat_musyawarah');
      return {
        ...prev,
        points: prev.points + (hasBadge ? 0 : 120),
        unlockedBadges: hasBadge
          ? prev.unlockedBadges
          : [...prev.unlockedBadges, 'sahabat_musyawarah'],
        groupWorksheet: {
          ...worksheet,
          savedAt: new Date().toISOString(),
        },
      };
    });
  };

  const updateAudioSettings = (partial: Partial<AudioSettings>) => {
    updateCurrentStudent((prev) => ({
      ...prev,
      audio: { ...prev.audio, ...partial },
    }));
  };

  const updateTeacherConfig = (partial: Partial<TeacherConfig>) => {
    setTeacherConfig((prev) => ({ ...prev, ...partial }));
  };

  const resetTeacherConfig = () => {
    setTeacherConfig(DEFAULT_TEACHER_CONFIG);
    try {
      localStorage.removeItem(TEACHER_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const resetProgress = () => {
    const fresh = createFreshStudentState(state.student.name, state.student.className);
    setStudentsMap((prev) => ({
      ...prev,
      [fresh.student.id]: fresh,
    }));
  };

  // Strict Sequential Helpers
  const isMeetingCompletedFor = (target: ProgressState, m: MeetingNumber): boolean => {
    if (m === 1) {
      return Boolean(target.completedMissions['misi-1']);
    }
    if (m === 2) {
      return Boolean(target.completedMissions['misi-2'] && target.completedMissions['misi-4']);
    }
    return Boolean(target.completedMissions['misi-3'] && target.groupWorksheet.savedAt);
  };

  const isMeetingCompleted = (m: MeetingNumber): boolean => isMeetingCompletedFor(state, m);

  const isMeetingUnlocked = (m: MeetingNumber): boolean => {
    if (!teacherConfig.meetings[m].isUnlocked) return false;
    if (!teacherConfig.strictSequence) return true;
    if (m === 1) return true;
    if (m === 2) return isMeetingCompleted(1);
    return isMeetingCompleted(1) && isMeetingCompleted(2);
  };

  const isShapeUnlocked = (shape: ShapeType): boolean => {
    if (shape === 'tabung') return isMeetingUnlocked(1);
    if (shape === 'setengah_bola') return isMeetingUnlocked(2);
    if (shape === 'kerucut') {
      if (!isMeetingUnlocked(2)) return false;
      if (teacherConfig.strictSequence && !state.completedMissions['misi-2']) return false;
      return true;
    }
    return isMeetingUnlocked(3);
  };

  const isMissionUnlocked = (mission: MissionData): boolean => {
    if (!isMeetingUnlocked(mission.meeting)) return false;
    // Within Pertemuan 2, require Misi 2 before Misi 3 (id: 'misi-4') if strictSequence is on
    if (teacherConfig.strictSequence && mission.id === 'misi-4') {
      return Boolean(state.completedMissions['misi-2']);
    }
    return true;
  };

  const getNextStepRecommendation = (targetState?: ProgressState): NextStepRecommendation => {
    const s = targetState || state;

    // Pertemuan 1: Tabung
    if (!isMeetingCompletedFor(s, 1)) {
      const m1Prog = s.missionProgress['misi-1'];
      return {
        meeting: 1,
        location: 'pertemuan',
        shape: 'tabung',
        missionId: 'misi-1',
        label: m1Prog
          ? `Pertemuan 1: Tabung (Langkah ${m1Prog.stepIdx + 1})`
          : 'Pertemuan 1: Tabung',
      };
    }

    // Pertemuan 2: Setengah Bola & Kerucut
    if (!isMeetingCompletedFor(s, 2)) {
      if (!s.completedMissions['misi-2']) {
        return {
          meeting: 2,
          location: 'pertemuan',
          shape: 'setengah_bola',
          missionId: 'misi-2',
          label: 'Pertemuan 2: Setengah Bola',
        };
      }
      return {
        meeting: 2,
        location: 'pertemuan',
        shape: 'kerucut',
        missionId: 'misi-4',
        label: 'Pertemuan 2: Kerucut',
      };
    }

    // Pertemuan 3: Gabungan, Musyawarah, Permainan
    if (!s.completedMissions['misi-3']) {
      return {
        meeting: 3,
        location: 'pertemuan',
        shape: 'gabungan',
        missionId: 'misi-3',
        label: 'Pertemuan 3: Gabungan',
      };
    }

    if (!s.groupWorksheet.savedAt) {
      return {
        meeting: 3,
        location: 'pertemuan',
        label: 'Pertemuan 3: Musyawarah Kelompok',
      };
    }

    return {
      meeting: 3,
      location: 'pertemuan',
      label: 'Pertemuan 3: Tantangan Akhir',
    };
  };

  const allStudents = useMemo(
    () =>
      Object.values(studentsMap).sort((a, b) =>
        b.lastUpdatedAt.localeCompare(a.lastUpdatedAt)
      ),
    [studentsMap]
  );

  return (
    <ProgressContext.Provider
      value={{
        state,
        isLoggedIn,
        allStudents,
        teacherConfig,
        effectiveMissions,
        effectiveSpeedQuestions,
        loginStudent,
        switchStudent,
        logoutStudent,
        updateStudentProfile,
        setActiveMeeting,
        saveMeetingStep,
        setLastLocation,
        markLocationVisited,
        markShapeExplored,
        markShapeStage,
        saveMissionStepProgress,
        completeMission,
        recordGameScore,
        unlockBadge,
        saveGroupWorksheet,
        updateAudioSettings,
        updateTeacherConfig,
        resetTeacherConfig,
        resetProgress,
        isMeetingCompleted,
        isMeetingUnlocked,
        isShapeUnlocked,
        isMissionUnlocked,
        getNextStepRecommendation,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return ctx;
}

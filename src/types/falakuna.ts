export type MeetingNumber = 1 | 2 | 3;

export type AppLocationId =
  | 'pembuka'
  | 'materi'
  | 'peta'
  | 'pertemuan'
  | 'masjid'
  | 'taman'
  | 'lab'
  | 'musyawarah'
  | 'gerbang'
  | 'galeri'
  | 'guru';

export type ShapeType = 'tabung' | 'setengah_bola' | 'kerucut' | 'gabungan';

export type SolidPartId =
  | 'alas'
  | 'tutup'
  | 'selimut'
  | 'kubah_luar'
  | 'penampang'
  | 'puncak'
  | 'garis_pelukis'
  | 'menara_tabung'
  | 'menara_kerucut'
  | 'kubah_atas'
  | 'badan_masjid';

export interface GuideMessage {
  character: 'rayyan' | 'nadia';
  speakerName: string;
  text: string;
  speechText?: string;
}

export interface IslamicReference {
  id: string;
  source: string;
  arabic: string;
  translation: string;
  valueTitle: string;
  mathConnection: string;
}

export interface MissionStep {
  id: string;
  prompt: string;
  type: 'inspect_3d' | 'choice' | 'numeric_input';
  targetPartId?: SolidPartId;
  options?: { id: string; label: string }[];
  correctAnswer: string;
  unit?: string;
  tolerance?: number;
  hint: string;
  explanationCorrect: string;
  explanationWrong: string;
}

export interface MissionData {
  id: string;
  meeting: MeetingNumber;
  number: string;
  title: string;
  locationName: string;
  shape: ShapeType;
  guide: 'rayyan' | 'nadia';
  story: string;
  islamicRef: IslamicReference;
  badgeId: string;
  badgeTitle: string;
  points: number;
  steps: MissionStep[];
  defaultParams: { r: number; t: number };
}

export interface BadgeInfo {
  id: string;
  title: string;
  description: string;
  islamicVirtue: string;
}

export interface GroupMember {
  name: string;
  role: string;
}

export interface GroupObservation {
  id: string;
  objectName: string;
  shapeName: string;
  elementsFound: string;
  formulaUsed: string;
  calculationResult: string;
}

export interface GroupWorksheetData {
  groupName: string;
  className: string;
  members: GroupMember[];
  selectedObjects: string[];
  observations: GroupObservation[];
  conclusion: string;
  islamicReflection: string;
  savedAt?: string;
}

export interface AudioSettings {
  soundEffects: boolean;
  backgroundMusic: boolean;
  voiceNarration: boolean;
}

export interface StudentProfile {
  id: string;
  name: string;
  className: string;
}

export interface MeetingPlan {
  meeting: MeetingNumber;
  title: string;
  topic: string;
  subtitle: string;
  learningGoal: string;
  teacherNote: string;
  isUnlocked: boolean;
  shapes: ShapeType[];
  missionIds: string[];
  recommendedLocation: AppLocationId;
  islamicValue: string;
}

export interface MissionOverride {
  title?: string;
  story?: string;
  points?: number;
  stepPrompts?: Record<string, string>;
  stepAnswers?: Record<string, string>;
  stepHints?: Record<string, string>;
}

export interface EditableSpeedQuestion {
  id: string;
  meeting: MeetingNumber;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TeacherConfig {
  teacherName: string;
  schoolName: string;
  welcomeBannerTitle: string;
  welcomeBannerMessage: string;
  teacherPin: string;
  teacherFeedbackForStudent: string;
  strictSequence: boolean;
  meetings: Record<MeetingNumber, MeetingPlan>;
  missionOverrides: Record<string, MissionOverride>;
  customSpeedQuestions: EditableSpeedQuestion[];
}

export interface MissionStepProgress {
  stepIdx: number;
  completedStepIds: string[];
  updatedAt: string;
}

export interface ShapeStageProgress {
  mengenal: boolean;
  eksplorasi: boolean;
  tantangan: boolean;
  refleksi: boolean;
}

export interface ProgressState {
  student: StudentProfile;
  points: number;
  visitedLocations: AppLocationId[];
  exploredShapes: ShapeType[];
  shapeStages: Record<ShapeType, ShapeStageProgress>;
  completedMissions: Record<string, { score: number; completedAt: string }>;
  missionProgress: Record<string, MissionStepProgress>;
  gameScores: Record<string, number>;
  unlockedBadges: string[];
  groupWorksheet: GroupWorksheetData;
  audio: AudioSettings;
  activeMeeting: MeetingNumber;
  meetingStepProgress?: Record<MeetingNumber, number>;
  lastLocation: AppLocationId;
  lastUpdatedAt: string;
}

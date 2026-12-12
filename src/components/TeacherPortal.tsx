import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Edit3,
  Lock,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  Unlock,
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { BADGES } from '../data/islamicContent';
import { EditableSpeedQuestion, MeetingNumber } from '../types/falakuna';
import { audioEngine } from '../utils/audioEngine';

export const TeacherPortal: React.FC = () => {
  const {
    state,
    allStudents,
    teacherConfig,
    effectiveMissions,
    updateTeacherConfig,
    resetTeacherConfig,
  } = useProgress();

  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [activeTab, setActiveTab] = useState<'recap' | 'editor'>('recap');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(state.student.id);
  const [selectedMissionId, setSelectedMissionId] = useState('misi-1');
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const inspectedStudent =
    allStudents.find((s) => s.student.id === selectedStudentId) || state;

  // New speed-math question form state
  const [newQMeeting, setNewQMeeting] = useState<MeetingNumber>(1);
  const [newQText, setNewQText] = useState('');
  const [newQOpts, setNewQOpts] = useState(['', '', '', '']);
  const [newQCorrect, setNewQCorrect] = useState(0);
  const [newQExplain, setNewQExplain] = useState('');

  const showNotice = (msg: string) => {
    setSavedToast(msg);
    window.setTimeout(() => setSavedToast(null), 3500);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === teacherConfig.teacherPin) {
      audioEngine.playSuccess();
      setUnlocked(true);
      setPinError(false);
    } else {
      audioEngine.playError();
      setPinError(true);
    }
  };

  const handleDownloadCSV = () => {
    audioEngine.playClick();
    const target = inspectedStudent;
    const rows: string[][] = [
      ['Laporan Rekap Pembelajaran FALAKUNA'],
      ['Sekolah', teacherConfig.schoolName],
      ['Guru Pendamping', teacherConfig.teacherName],
      ['Nama Siswa', target.student.name],
      ['Kelas', target.student.className],
      ['Total Poin', String(target.points)],
      ['Lencana Diraih', `${target.unlockedBadges.length}/${BADGES.length}`],
      [],
      ['--- REKAP MISI PER PERTEMUAN ---'],
      ['Pertemuan', 'Misi', 'Status', 'Skor Diperoleh', 'Skor Maksimal'],
    ];

    effectiveMissions.forEach((m) => {
      const done = target.completedMissions[m.id];
      rows.push([
        `Pertemuan ${m.meeting}`,
        `${m.number}: ${m.title}`,
        done ? 'Tuntas' : 'Belum Selesai',
        String(done ? done.score : 0),
        String(m.points),
      ]);
    });

    rows.push([]);
    rows.push(['--- REKAP SKOR PERMAINAN ---']);
    rows.push(['Permainan', 'Skor Terbaik']);
    const gameLabels: Record<string, string> = {
      rakit3d: 'Rakit Masjid 3D',
      tts: 'Teka-Teki Silang',
      cocokkan: 'Cocokkan Objek',
      susun: 'Susun Bangun Ruang',
      tebak3d: 'Tebak Bagian 3D',
      cepat: 'Tantangan Hitung Cepat',
    };
    Object.entries(gameLabels).forEach(([k, label]) => {
      rows.push([label, String(target.gameScores[k] || 0)]);
    });

    rows.push([]);
    rows.push(['--- REKAP LEMBAR KERJA KELOMPOK ---']);
    rows.push(['Nama Kelompok', target.groupWorksheet.groupName]);
    rows.push(['Kesimpulan Kelompok', target.groupWorksheet.conclusion || '-']);
    rows.push(['Refleksi Nilai Islam', target.groupWorksheet.islamicReflection || '-']);

    const csvContent = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_FALAKUNA_${target.student.name.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!unlocked) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14">
        <div className="bg-[#FDFBF7] border border-[#C59B27]/60 rounded-2xl p-6 sm:p-8 shadow-md space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#043927] flex items-center justify-center text-[#D4AF37]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#043927]">
                Portal & Editor Guru
              </h1>
              <p className="text-xs sm:text-sm text-[#354F46]">
                Akses rekap nilai siswa & ubah konten halaman pembelajaran
              </p>
            </div>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#0E221B] mb-1.5">
                Masukkan PIN Guru (PIN bawaan: <span className="font-math font-bold">1234</span>)
              </label>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                placeholder="Ketik PIN guru..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#D9CEB8] bg-white font-math text-base focus:outline-none focus:border-[#065F46]"
              />
              {pinError && (
                <p className="text-xs text-red-700 mt-1.5">
                  PIN tidak cocok. Gunakan PIN bawaan 1234 atau PIN yang telah Anda simpan.
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#065F46] text-[#FAF7F0] hover:bg-[#043927] cursor-pointer"
              >
                <Unlock className="w-4 h-4 text-[#D4AF37]" />
                <span>Buka Mode Guru</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSuccess();
                  setUnlocked(true);
                }}
                className="px-4 py-2.5 text-xs font-semibold rounded-xl border border-[#D9CEB8] text-[#043927] hover:bg-[#F3EDE0] cursor-pointer"
              >
                Masuk Cepat
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const editingMission = effectiveMissions.find((m) => m.id === selectedMissionId) || effectiveMissions[0];
  const currentOv = teacherConfig.missionOverrides[editingMission.id] || {};

  const updateMissionOverride = (patch: Partial<typeof currentOv>) => {
    updateTeacherConfig({
      missionOverrides: {
        ...teacherConfig.missionOverrides,
        [editingMission.id]: { ...currentOv, ...patch },
      },
    });
  };

  const handleAddSpeedQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQText.trim() || newQOpts.some((o) => !o.trim())) return;
    audioEngine.playSuccess();
    const item: EditableSpeedQuestion = {
      id: `custom-${Date.now()}`,
      meeting: newQMeeting,
      question: newQText.trim(),
      options: newQOpts.map((o) => o.trim()),
      correctIndex: newQCorrect,
      explanation: newQExplain.trim() || 'Jawaban dihitung sesuai rumus bangun ruang sisi lengkung.',
    };
    updateTeacherConfig({
      customSpeedQuestions: [...teacherConfig.customSpeedQuestions, item],
    });
    setNewQText('');
    setNewQOpts(['', '', '', '']);
    setNewQExplain('');
    showNotice('Soal tambahan berhasil ditambahkan ke Tantangan Hitung Cepat!');
  };

  const totalGameScore = Object.values(inspectedStudent.gameScores).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#065F46]">
            Mode Guru · {teacherConfig.schoolName}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#043927]">
            Rekap Nilai Siswa & Editor Halaman Guru
          </h1>
        </div>

        <div className="flex flex-wrap gap-2 p-1.5 bg-[#F3EDE0] border border-[#D9CEB8] rounded-xl no-print">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setActiveTab('recap');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg cursor-pointer ${
              activeTab === 'recap'
                ? 'bg-[#065F46] text-[#FAF7F0]'
                : 'text-[#0E221B] hover:bg-white/60'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Rekap Progres & Nilai</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setActiveTab('editor');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg cursor-pointer ${
              activeTab === 'editor'
                ? 'bg-[#065F46] text-[#FAF7F0]'
                : 'text-[#0E221B] hover:bg-white/60'
            }`}
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Halaman & Soal</span>
          </button>
        </div>
      </div>

      {savedToast && (
        <div className="p-3.5 rounded-xl bg-[#EBF3EF] border border-[#059669]/40 text-sm font-semibold text-[#043927]">
          {savedToast}
        </div>
      )}

      {/* ============================================================
          TAB 1: REKAP NILAI & PROGRES UNTUK GURU
      ============================================================ */}
      {activeTab === 'recap' && (
        <div className="space-y-6">
          {/* Student Selector + Overview + Export Controls */}
          <div className="bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#354F46]">Identitas Peserta Didik</p>
              <h2 className="font-display text-2xl font-bold text-[#043927]">
                {inspectedStudent.student.name} · Kelas {inspectedStudent.student.className}
              </h2>
              <p className="text-xs sm:text-sm text-[#354F46]">
                Pertemuan Aktif: <strong>Pertemuan {inspectedStudent.activeMeeting}</strong> · Guru:{' '}
                <strong>{teacherConfig.teacherName}</strong>
              </p>

              {allStudents.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 pt-1 no-print">
                  <span className="text-xs font-semibold text-[#065F46]">Pilih Akun Siswa:</span>
                  <select
                    value={inspectedStudent.student.id}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#D9CEB8] bg-white text-[#043927]"
                  >
                    {allStudents.map((s) => (
                      <option key={s.student.id} value={s.student.id}>
                        {s.student.name} ({s.student.className}) — {s.points} poin
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 no-print">
              <button
                type="button"
                onClick={handleDownloadCSV}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-[#065F46] text-[#FAF7F0] hover:bg-[#043927] cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#D4AF37]" />
                <span>Unduh Rekap CSV</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#D9CEB8] text-[#043927] hover:bg-[#F3EDE0] cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Laporan</span>
              </button>
            </div>
          </div>

          {/* 4 KPI Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-[#043927] text-[#FAF7F0]">
              <p className="text-xs text-[#D4AF37]">Total Poin Siswa</p>
              <p className="font-display text-3xl font-bold tabular-nums mt-1">
                {inspectedStudent.points}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#D9CEB8]">
              <p className="text-xs text-[#354F46]">Misi Tuntas</p>
              <p className="font-display text-3xl font-bold text-[#043927] tabular-nums mt-1">
                {Object.keys(inspectedStudent.completedMissions).length} / {effectiveMissions.length}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#D9CEB8]">
              <p className="text-xs text-[#354F46]">Total Skor Permainan</p>
              <p className="font-display text-3xl font-bold text-[#043927] tabular-nums mt-1">
                {totalGameScore}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#D9CEB8]">
              <p className="text-xs text-[#354F46]">Lencana Diraih</p>
              <p className="font-display text-3xl font-bold text-[#043927] tabular-nums mt-1">
                {inspectedStudent.unlockedBadges.length} / {BADGES.length}
              </p>
            </div>
          </div>

          {/* Table: Rekap Per Pertemuan & Misi */}
          <div className="bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#043927]">
              Rekap Misi per Pertemuan (1, 2, dan 3)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#D9CEB8] text-xs text-[#354F46]">
                    <th className="py-2.5 pr-4">Pertemuan</th>
                    <th className="py-2.5 pr-4">Nama Misi</th>
                    <th className="py-2.5 pr-4">Materi</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Skor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DEC9]">
                  {effectiveMissions.map((m) => {
                    const rec = inspectedStudent.completedMissions[m.id];
                    const midProg = inspectedStudent.missionProgress[m.id];
                    return (
                      <tr key={m.id}>
                        <td className="py-3 pr-4 font-semibold text-[#065F46]">
                          Pertemuan {m.meeting}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#043927]">
                          {m.number}: {m.title}
                        </td>
                        <td className="py-3 pr-4 text-[#354F46] capitalize">
                          {m.shape.replace('_', ' ')}
                        </td>
                        <td className="py-3 pr-4">
                          {rec ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Tuntas</span>
                            </span>
                          ) : midProg ? (
                            <span className="text-xs font-semibold text-[#065F46]">
                              Sedang berjalan (Langkah {midProg.stepIdx + 1})
                            </span>
                          ) : (
                            <span className="text-xs text-[#8E680A]">Belum dikerjakan</span>
                          )}
                        </td>
                        <td className="py-3 text-right font-math font-semibold tabular-nums text-[#043927]">
                          {rec ? rec.score : 0} / {m.points}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Games & Group Musyawarah Recap */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl p-5 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#043927]">
                Rekap Skor 5 Permainan
              </h3>
              <div className="space-y-2 text-sm">
                {[
                  { id: 'rakit3d', label: 'A. Rakit Masjid 3D' },
                  { id: 'tts', label: 'B. Teka-Teki Silang' },
                  { id: 'cocokkan', label: 'C. Cocokkan Objek' },
                  { id: 'susun', label: 'D. Susun Bangun Ruang' },
                  { id: 'tebak3d', label: 'E. Tebak Bagian 3D' },
                  { id: 'cepat', label: 'F. Tantangan Hitung Cepat' },
                ].map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center justify-between py-2 border-b border-[#E6DEC9] last:border-0"
                  >
                    <span className="text-[#0E221B]">{g.label}</span>
                    <span className="font-math font-semibold text-[#065F46] tabular-nums">
                      {inspectedStudent.gameScores[g.id] || 0} poin
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl p-5 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#043927]">
                Rekap Hasil Musyawarah Kelompok (Pertemuan 3)
              </h3>
              <div className="text-sm space-y-2">
                <p>
                  <strong>Kelompok:</strong> {inspectedStudent.groupWorksheet.groupName} (Kelas{' '}
                  {inspectedStudent.groupWorksheet.className})
                </p>
                <p>
                  <strong>Anggota:</strong>{' '}
                  {inspectedStudent.groupWorksheet.members
                    .map((m) => `${m.name} (${m.role})`)
                    .join(', ')}
                </p>
                <div className="p-3 rounded-xl bg-[#FAF7F0] border border-[#E6DEC9]">
                  <p className="text-xs font-semibold text-[#065F46]">Kesimpulan Kelompok:</p>
                  <p className="text-xs sm:text-sm text-[#0E221B] mt-0.5">
                    {inspectedStudent.groupWorksheet.conclusion || 'Belum diisi oleh kelompok.'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF7F0] border border-[#E6DEC9]">
                  <p className="text-xs font-semibold text-[#8E680A]">Refleksi Nilai Islam:</p>
                  <p className="text-xs sm:text-sm text-[#0E221B] mt-0.5">
                    {inspectedStudent.groupWorksheet.islamicReflection ||
                      'Belum diisi oleh kelompok.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Teacher Feedback Input */}
          <div className="bg-[#FDFBF7] border border-[#C59B27]/60 rounded-2xl p-5 space-y-3 no-print">
            <h3 className="font-display text-lg font-bold text-[#043927]">
              Catatan & Umpan Balik Guru untuk Siswa
            </h3>
            <p className="text-xs sm:text-sm text-[#354F46]">
              Catatan ini akan tampil di halaman Alur 3 Pertemuan agar siswa membaca evaluasi dari
              Bapak/Ibu Guru.
            </p>
            <textarea
              rows={2}
              value={teacherConfig.teacherFeedbackForStudent}
              onChange={(e) =>
                updateTeacherConfig({ teacherFeedbackForStudent: e.target.value })
              }
              placeholder="Contoh: Bagus sekali! Pertahankan ketelitian saat mengubah diameter menjadi jari-jari pada Pertemuan 2."
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#D9CEB8] bg-white"
            />
            <button
              type="button"
              onClick={() => {
                audioEngine.playSuccess();
                showNotice('Catatan guru berhasil disimpan dan ditampilkan kepada siswa!');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-[#065F46] text-[#FAF7F0] hover:bg-[#043927] cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#D4AF37]" />
              <span>Simpan Catatan Guru</span>
            </button>
          </div>
        </div>
      )}

      {/* ============================================================
          TAB 2: HALAMAN YANG DAPAT DIEDIT GURU
      ============================================================ */}
      {activeTab === 'editor' && (
        <div className="space-y-6">
          {/* 1. Edit Identitas & Halaman Pembuka */}
          <section className="bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-[#043927]">
                1. Edit Identitas Sekolah & Halaman Pembuka
              </h2>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  resetTeacherConfig();
                  showNotice('Seluruh konten dikembalikan ke pengaturan awal FALAKUNA.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#D9CEB8] text-[#354F46] hover:bg-[#F3EDE0] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset ke Bawaan</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#354F46] mb-1">
                  Nama Guru Pendamping
                </label>
                <input
                  type="text"
                  value={teacherConfig.teacherName}
                  onChange={(e) => updateTeacherConfig({ teacherName: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#D9CEB8] bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#354F46] mb-1">
                  Nama Sekolah / Madrasah
                </label>
                <input
                  type="text"
                  value={teacherConfig.schoolName}
                  onChange={(e) => updateTeacherConfig({ schoolName: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#D9CEB8] bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#354F46] mb-1">
                  PIN Mode Guru
                </label>
                <input
                  type="text"
                  value={teacherConfig.teacherPin}
                  onChange={(e) => updateTeacherConfig({ teacherPin: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#D9CEB8] bg-white font-math"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#354F46] mb-1">
                Judul Utama Halaman Pembuka
              </label>
              <input
                type="text"
                value={teacherConfig.welcomeBannerTitle}
                onChange={(e) => updateTeacherConfig({ welcomeBannerTitle: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#D9CEB8] bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#354F46] mb-1">
                Pesan Pengantar Guru (Tampil di Pembuka & Alur 3 Pertemuan)
              </label>
              <textarea
                rows={2}
                value={teacherConfig.welcomeBannerMessage}
                onChange={(e) => updateTeacherConfig({ welcomeBannerMessage: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#D9CEB8] bg-white"
              />
            </div>
          </section>

          {/* 2. Edit 3 Pertemuan */}
          <section className="bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-[#043927]">
                2. Pengaturan & Edit Halaman 3 Pertemuan
              </h2>
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#EBF3EF] border border-[#065F46]/30 text-xs font-bold text-[#043927] cursor-pointer">
                <input
                  type="checkbox"
                  checked={teacherConfig.strictSequence}
                  onChange={(e) => updateTeacherConfig({ strictSequence: e.target.checked })}
                  className="accent-[#065F46] w-4 h-4"
                />
                <span>Wajib Selesai Berurutan (P1 → P2 → P3)</span>
              </label>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {([1, 2, 3] as MeetingNumber[]).map((mNum) => {
                const plan = teacherConfig.meetings[mNum];
                const updatePlan = (patch: Partial<typeof plan>) =>
                  updateTeacherConfig({
                    meetings: {
                      ...teacherConfig.meetings,
                      [mNum]: { ...plan, ...patch },
                    },
                  });

                return (
                  <div
                    key={mNum}
                    className="p-4 rounded-xl bg-[#FAF7F0] border border-[#D9CEB8] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-base font-bold text-[#043927]">
                        {plan.title}
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={plan.isUnlocked}
                          onChange={(e) => updatePlan({ isUnlocked: e.target.checked })}
                          className="accent-[#065F46] w-4 h-4"
                        />
                        <span>Dibuka untuk Siswa</span>
                      </label>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#354F46] mb-1">
                        Topik Pertemuan
                      </label>
                      <input
                        type="text"
                        value={plan.topic}
                        onChange={(e) => updatePlan({ topic: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#354F46] mb-1">
                        Tujuan Setelah Penjelasan Guru
                      </label>
                      <textarea
                        rows={2}
                        value={plan.learningGoal}
                        onChange={(e) => updatePlan({ learningGoal: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#8E680A] mb-1">
                        Catatan Khusus Guru
                      </label>
                      <textarea
                        rows={2}
                        value={plan.teacherNote}
                        onChange={(e) => updatePlan({ teacherNote: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. Edit Misi & Kunci Jawaban */}
          <section className="bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-[#043927]">
                3. Edit Cerita, Soal & Kunci Jawaban Misi
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {effectiveMissions.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMissionId(m.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                      selectedMissionId === m.id
                        ? 'bg-[#065F46] text-[#FAF7F0]'
                        : 'bg-[#F3EDE0] text-[#0E221B]'
                    }`}
                  >
                    {m.number} (P{m.meeting})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#354F46] mb-1">
                  Judul Misi
                </label>
                <input
                  type="text"
                  value={editingMission.title}
                  onChange={(e) => updateMissionOverride({ title: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#D9CEB8] bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#354F46] mb-1">
                  Poin Hadiah
                </label>
                <input
                  type="number"
                  min={50}
                  step={25}
                  value={editingMission.points}
                  onChange={(e) => updateMissionOverride({ points: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#D9CEB8] bg-white font-math"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#354F46] mb-1">
                Cerita Pengantar Misi
              </label>
              <textarea
                rows={2}
                value={editingMission.story}
                onChange={(e) => updateMissionOverride({ story: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#D9CEB8] bg-white"
              />
            </div>

            <div className="space-y-3">
              {editingMission.steps.map((st, idx) => (
                <div
                  key={st.id}
                  className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#E6DEC9] space-y-2"
                >
                  <p className="text-xs font-semibold text-[#065F46]">
                    Langkah {idx + 1} ({st.type === 'inspect_3d' ? 'Klik Objek 3D' : st.type === 'choice' ? 'Pilihan Konsep' : 'Isian Hitungan'})
                  </p>
                  <input
                    type="text"
                    value={st.prompt}
                    onChange={(e) =>
                      updateMissionOverride({
                        stepPrompts: { ...(currentOv.stepPrompts || {}), [st.id]: e.target.value },
                      })
                    }
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={st.hint}
                      onChange={(e) =>
                        updateMissionOverride({
                          stepHints: { ...(currentOv.stepHints || {}), [st.id]: e.target.value },
                        })
                      }
                      placeholder="Petunjuk"
                      className="px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white"
                    />
                    {st.type === 'numeric_input' && (
                      <input
                        type="text"
                        value={st.correctAnswer}
                        onChange={(e) =>
                          updateMissionOverride({
                            stepAnswers: {
                              ...(currentOv.stepAnswers || {}),
                              [st.id]: e.target.value,
                            },
                          })
                        }
                        placeholder="Kunci jawaban angka"
                        className="px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white font-math"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Tambah Soal Hitung Cepat */}
          <section className="bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#043927]">
              4. Tambah Soal Latihan di Permainan Hitung Cepat
            </h2>

            <form onSubmit={handleAddSpeedQuestion} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#354F46] mb-1">
                    Untuk Pertemuan
                  </label>
                  <select
                    value={newQMeeting}
                    onChange={(e) => setNewQMeeting(Number(e.target.value) as MeetingNumber)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#D9CEB8] bg-white"
                  >
                    <option value={1}>Pertemuan 1 (Tabung)</option>
                    <option value={2}>Pertemuan 2 (Kerucut & Bola)</option>
                    <option value={3}>Pertemuan 3 (Gabungan)</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#354F46] mb-1">
                    Pertanyaan Matematika
                  </label>
                  <input
                    type="text"
                    value={newQText}
                    onChange={(e) => setNewQText(e.target.value)}
                    placeholder="Contoh: Sebuah tabung berjari-jari 14 cm dan tinggi 10 cm. Hitung volumenya!"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#D9CEB8] bg-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {newQOpts.map((opt, idx) => (
                  <div key={idx}>
                    <label className="flex items-center gap-1.5 text-xs text-[#354F46] mb-1">
                      <input
                        type="radio"
                        name="newQCorrect"
                        checked={newQCorrect === idx}
                        onChange={() => setNewQCorrect(idx)}
                        className="accent-[#065F46]"
                      />
                      <span>Opsi {String.fromCharCode(65 + idx)} {newQCorrect === idx ? '(Benar)' : ''}</span>
                    </label>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const copy = [...newQOpts];
                        copy[idx] = e.target.value;
                        setNewQOpts(copy);
                      }}
                      placeholder={`Pilihan ${String.fromCharCode(65 + idx)}`}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white"
                      required
                    />
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={newQExplain}
                  onChange={(e) => setNewQExplain(e.target.value)}
                  placeholder="Pembahasan langkah penyelesaian (tampil setelah siswa menjawab)"
                  className="flex-1 px-3 py-2 text-xs rounded-xl border border-[#D9CEB8] bg-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2 text-sm font-semibold rounded-xl bg-[#065F46] text-[#FAF7F0] hover:bg-[#043927] cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#D4AF37]" />
                  <span>Tambahkan Soal</span>
                </button>
              </div>
            </form>

            {teacherConfig.customSpeedQuestions.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-[#E6DEC9]">
                <p className="text-xs font-semibold text-[#043927]">
                  Soal Tambahan Guru ({teacherConfig.customSpeedQuestions.length}):
                </p>
                {teacherConfig.customSpeedQuestions.map((cq) => (
                  <div
                    key={cq.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF7F0] border border-[#E6DEC9] text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#065F46] mr-2">
                        [Pertemuan {cq.meeting}]
                      </span>
                      <span className="text-[#0E221B]">{cq.question}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateTeacherConfig({
                          customSpeedQuestions: teacherConfig.customSpeedQuestions.filter(
                            (x) => x.id !== cq.id
                          ),
                        })
                      }
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                      aria-label="Hapus soal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

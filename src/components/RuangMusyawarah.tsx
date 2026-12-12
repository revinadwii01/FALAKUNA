import React, { useState } from 'react';
import { ArrowLeft, Calculator, CheckCircle2, Lock, Plus, Save, Trash2, Users } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { ISLAMIC_REFERENCES } from '../data/islamicContent';
import { GeometryExplorer3D } from '../three/GeometryExplorer3D';
import { GroupObservation, GroupWorksheetData } from '../types/falakuna';
import { audioEngine } from '../utils/audioEngine';

const DISCOVERABLE_OBJECTS = [
  'Beduk Masjid (Tabung)',
  'Kubah Utama (Setengah Bola)',
  'Atap Puncak Menara (Kerucut)',
  'Menara & Kubah Masjid (Gabungan)',
  'Tudung Saji Acara Masjid (Kerucut)',
  'Tiang Pilar Bundar (Tabung)',
];

export const RuangMusyawarah: React.FC<{ onGoToMeetings?: () => void }> = ({
  onGoToMeetings,
}) => {
  const { state, saveGroupWorksheet, isMeetingUnlocked } = useProgress();
  const [form, setForm] = useState<GroupWorksheetData>(state.groupWorksheet);
  const [savedNotice, setSavedNotice] = useState(false);

  // Interactive calculator helper for group verification
  const [calcShape, setCalcShape] = useState<'tabung' | 'setengah_bola' | 'kerucut'>('tabung');
  const [calcR, setCalcR] = useState(7);
  const [calcT, setCalcT] = useState(10);

  const toggleObject = (objName: string) => {
    audioEngine.playClick();
    setForm((prev) => {
      const exists = prev.selectedObjects.includes(objName);
      return {
        ...prev,
        selectedObjects: exists
          ? prev.selectedObjects.filter((o) => o !== objName)
          : [...prev.selectedObjects, objName],
      };
    });
  };

  const updateMember = (idx: number, field: 'name' | 'role', value: string) => {
    setForm((prev) => {
      const next = [...prev.members];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, members: next };
    });
  };

  const addMember = () => {
    if (form.members.length >= 5) return;
    audioEngine.playClick();
    setForm((prev) => ({
      ...prev,
      members: [
        ...prev.members,
        { name: `Siswa ${prev.members.length + 1}`, role: 'Penyaji Kesimpulan' },
      ],
    }));
  };

  const removeMember = (idx: number) => {
    if (form.members.length <= 3) return;
    audioEngine.playClick();
    setForm((prev) => ({
      ...prev,
      members: prev.members.filter((_, i) => i !== idx),
    }));
  };

  const addObservation = () => {
    audioEngine.playClick();
    const newObs: GroupObservation = {
      id: `obs-${Date.now()}`,
      objectName: '',
      shapeName: 'Tabung',
      elementsFound: '',
      formulaUsed: '',
      calculationResult: '',
    };
    setForm((prev) => ({ ...prev, observations: [...prev.observations, newObs] }));
  };

  const updateObservation = (
    idx: number,
    field: keyof GroupObservation,
    value: string
  ) => {
    setForm((prev) => {
      const next = [...prev.observations];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, observations: next };
    });
  };

  const removeObservation = (idx: number) => {
    if (form.observations.length <= 1) return;
    audioEngine.playClick();
    setForm((prev) => ({
      ...prev,
      observations: prev.observations.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    audioEngine.playSuccess();
    saveGroupWorksheet(form);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 4000);
  };

  // Group calculation verifier
  const pi = calcR % 7 === 0 ? 22 / 7 : 3.14;
  const calcResult = (() => {
    if (calcShape === 'tabung') {
      const luas = 2 * pi * calcR * (calcR + calcT);
      const vol = pi * calcR * calcR * calcT;
      return {
        formula: 'L = 2πr(r + t), V = πr²t',
        luas: luas.toFixed(2).replace('.00', ''),
        vol: vol.toFixed(2).replace('.00', ''),
      };
    }
    if (calcShape === 'setengah_bola') {
      const luas = 2 * pi * calcR * calcR;
      const vol = (2 / 3) * pi * calcR * calcR * calcR;
      return {
        formula: 'L_kubah = 2πr², V = ⅔πr³',
        luas: luas.toFixed(2).replace('.00', ''),
        vol: vol.toFixed(2).replace('.00', ''),
      };
    }
    const s = Math.sqrt(calcR * calcR + calcT * calcT);
    const luas = pi * calcR * (calcR + s);
    const vol = (1 / 3) * pi * calcR * calcR * calcT;
    return {
      formula: `s = ${s.toFixed(2)}, L = πr(r + s), V = ⅓πr²t`,
      luas: luas.toFixed(2).replace('.00', ''),
      vol: vol.toFixed(2).replace('.00', ''),
    };
  })();

  if (!isMeetingUnlocked(3)) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="bg-[#FDFBF7] border border-[#C59B27]/60 rounded-2xl p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#043927] text-[#D4AF37] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#043927]">
            Ruang Musyawarah Masih Terkunci
          </h1>
          <p className="text-sm text-[#354F46]">
            Aktivitas kelompok berada pada <strong>Pertemuan 3</strong>. Tuntaskan Pertemuan 1 dan
            Pertemuan 2 terlebih dahulu untuk membukanya.
          </p>
          {onGoToMeetings && (
            <button
              type="button"
              onClick={onGoToMeetings}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl bg-[#065F46] text-[#FAF7F0] hover:bg-[#043927] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Alur 3 Pertemuan</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#065F46]">
            Pertemuan 3 · Ruang Musyawarah (3–5 Siswa)
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#043927]">
            Ekspedisi Geometri Masjid
          </h1>
        </div>
        <p className="text-xs text-[#8E680A] font-medium">
          &ldquo;{ISLAMIC_REFERENCES.teamwork.translation}&rdquo; ({ISLAMIC_REFERENCES.teamwork.source})
        </p>
      </div>

      {/* Main Split: Left = 3D Observation Reference + Verifier | Right = Digital Group Worksheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl overflow-hidden">
            <div className="h-[300px] w-full relative bg-[#F5EFE2]">
              <GeometryExplorer3D
                shape="gabungan"
                radiusParam={7}
                heightParam={10}
                explodeAmount={0.4}
                showNet={false}
                showCrossSection={false}
                showDimensions
              />
              <div className="absolute top-3 left-3 bg-[#FAF7F0]/95 border border-[#D9CEB8] rounded-lg px-3 py-1.5 pointer-events-none">
                <p className="text-[11px] font-medium text-[#065F46]">Langkah 1 · Pengamatan 3D</p>
                <p className="text-xs font-bold text-[#043927]">Struktur Gabungan Masjid</p>
              </div>
            </div>
            <div className="p-4 text-xs text-[#4A635A] leading-relaxed">
              Putar model 3D di atas bersama teman kelompokmu. Amati bagaimana tabung, kerucut, dan
              setengah bola menyusun menara dan kubah masjid.
            </div>
          </div>

          {/* Group Calculation Verifier */}
          <div className="bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#065F46]" />
              <h2 className="font-display text-base font-bold text-[#043927]">
                Alat Cek Hitungan Kelompok
              </h2>
            </div>
            <p className="text-xs text-[#4A635A]">
              Gunakan untuk memeriksa ketelitian perhitungan manual kelompokmu sebelum dicatat.
            </p>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={calcShape}
                onChange={(e) =>
                  setCalcShape(e.target.value as 'tabung' | 'setengah_bola' | 'kerucut')
                }
                className="px-2.5 py-2 text-xs rounded-lg border border-[#D9CEB8] bg-white text-[#043927]"
              >
                <option value="tabung">Tabung</option>
                <option value="setengah_bola">½ Bola</option>
                <option value="kerucut">Kerucut</option>
              </select>
              <input
                type="number"
                min={1}
                value={calcR}
                onChange={(e) => setCalcR(Math.max(1, Number(e.target.value)))}
                aria-label="Jari-jari r"
                placeholder="r"
                className="px-2.5 py-2 text-xs rounded-lg border border-[#D9CEB8] bg-white font-math"
              />
              <input
                type="number"
                min={1}
                value={calcT}
                disabled={calcShape === 'setengah_bola'}
                onChange={(e) => setCalcT(Math.max(1, Number(e.target.value)))}
                aria-label="Tinggi t"
                placeholder="t"
                className="px-2.5 py-2 text-xs rounded-lg border border-[#D9CEB8] bg-white font-math disabled:opacity-50"
              />
            </div>
            <div className="p-3 rounded-xl bg-[#043927] text-[#FAF7F0] text-xs space-y-1 font-math">
              <p className="text-[#D4AF37]">{calcResult.formula}</p>
              <p>Luas ≈ {calcResult.luas} satuan²</p>
              <p>Volume ≈ {calcResult.vol} satuan³</p>
            </div>
          </div>

          {/* Islamic Values Card */}
          <div className="bg-[#FAF7F0] border border-[#C59B27]/50 rounded-2xl p-5 space-y-2">
            <p className="text-xs font-semibold text-[#9A7412]">
              Nilai Amanah & Musyawarah ({ISLAMIC_REFERENCES.amanah.source})
            </p>
            <p className="text-xs text-[#11241E] leading-relaxed">
              {ISLAMIC_REFERENCES.amanah.mathConnection}
            </p>
          </div>
        </div>

        {/* Right Column: Digital Group Worksheet Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl p-5 sm:p-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E6DEC9]">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#065F46]" />
              <h2 className="font-display text-xl font-bold text-[#043927]">
                Lembar Kerja Digital Kelompok
              </h2>
            </div>
            {form.savedAt && (
              <span className="text-xs text-[#065F46] font-medium">
                Tersimpan · {new Date(form.savedAt).toLocaleTimeString('id-ID')}
              </span>
            )}
          </div>

          {/* Group Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A635A] mb-1">Nama Kelompok</label>
              <input
                type="text"
                value={form.groupName}
                onChange={(e) => setForm({ ...form, groupName: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#D9CEB8] bg-white text-[#043927]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A635A] mb-1">Kelas</label>
              <input
                type="text"
                value={form.className}
                onChange={(e) => setForm({ ...form, className: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#D9CEB8] bg-white text-[#043927]"
                required
              />
            </div>
          </div>

          {/* Members & Roles (3-5 students) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#065F46]">
                Anggota & Pembagian Peran Amanah (3–5 Siswa)
              </h3>
              {form.members.length < 5 && (
                <button
                  type="button"
                  onClick={addMember}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#065F46] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Anggota</span>
                </button>
              )}
            </div>
            <div className="space-y-2">
              {form.members.map((m, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={m.name}
                    onChange={(e) => updateMember(idx, 'name', e.target.value)}
                    placeholder="Nama siswa"
                    className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white"
                  />
                  <input
                    type="text"
                    value={m.role}
                    onChange={(e) => updateMember(idx, 'role', e.target.value)}
                    placeholder="Peran amanah"
                    className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white"
                  />
                  {form.members.length > 3 && (
                    <button
                      type="button"
                      onClick={() => removeMember(idx)}
                      className="p-1.5 text-[#4A635A] hover:text-red-700 cursor-pointer"
                      aria-label="Hapus anggota"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Step 2: Found Objects */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#065F46]">
              Langkah 2 · Objek Geometri yang Ditemukan di Kawasan Masjid
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DISCOVERABLE_OBJECTS.map((obj) => {
                const checked = form.selectedObjects.includes(obj);
                return (
                  <button
                    key={obj}
                    type="button"
                    onClick={() => toggleObject(obj)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                      checked
                        ? 'bg-[#EBF3EF] border-[#065F46] text-[#043927] font-semibold'
                        : 'bg-white border-[#D9CEB8] text-[#4A635A]'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        checked ? 'text-[#059669]' : 'text-[#D9CEB8]'
                      }`}
                    />
                    <span>{obj}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Steps 3-5: Observation & Calculation Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#065F46]">
                Langkah 3–5 · Catatan Unsur, Rumus & Hasil Hitungan
              </h3>
              <button
                type="button"
                onClick={addObservation}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#065F46] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Baris Pengamatan</span>
              </button>
            </div>

            <div className="space-y-3">
              {form.observations.map((obs, idx) => (
                <div
                  key={obs.id}
                  className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#D9CEB8] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#043927]">
                      Pengamatan #{idx + 1}
                    </span>
                    {form.observations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeObservation(idx)}
                        className="text-xs text-[#4A635A] hover:text-red-700 cursor-pointer"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={obs.objectName}
                      onChange={(e) => updateObservation(idx, 'objectName', e.target.value)}
                      placeholder="Nama objek (misal: Kubah Utama)"
                      className="px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white"
                    />
                    <input
                      type="text"
                      value={obs.shapeName}
                      onChange={(e) => updateObservation(idx, 'shapeName', e.target.value)}
                      placeholder="Bangun ruang (misal: Setengah Bola)"
                      className="px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white"
                    />
                  </div>
                  <input
                    type="text"
                    value={obs.elementsFound}
                    onChange={(e) => updateObservation(idx, 'elementsFound', e.target.value)}
                    placeholder="Unsur yang diamati (r, d, t, s)"
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={obs.formulaUsed}
                      onChange={(e) => updateObservation(idx, 'formulaUsed', e.target.value)}
                      placeholder="Rumus yang disepakati"
                      className="px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white font-math"
                    />
                    <input
                      type="text"
                      value={obs.calculationResult}
                      onChange={(e) =>
                        updateObservation(idx, 'calculationResult', e.target.value)
                      }
                      placeholder="Hasil hitung & satuan"
                      className="px-3 py-1.5 text-xs rounded-lg border border-[#D9CEB8] bg-white font-math"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Steps 6-7: Conclusion & Islamic Reflection */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#065F46] mb-1">
                Langkah 6 · Kesimpulan Matematis Kelompok
              </label>
              <textarea
                rows={2}
                value={form.conclusion}
                onChange={(e) => setForm({ ...form, conclusion: e.target.value })}
                placeholder="Tuliskan kesimpulan kelompok mengenai unsur, rumus luas permukaan, dan volume bangun ruang sisi lengkung di masjid..."
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#D9CEB8] bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9A7412] mb-1">
                Langkah 7 · Refleksi Nilai Kerja Sama, Tanggung Jawab, Amanah & Saling Menghargai
              </label>
              <textarea
                rows={2}
                value={form.islamicReflection}
                onChange={(e) => setForm({ ...form, islamicReflection: e.target.value })}
                placeholder="Bagaimana kelompokmu membagi tugas dengan amanah dan saling menghargai pendapat saat berdiskusi?"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#D9CEB8] bg-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6DEC9]">
            {savedNotice ? (
              <span className="text-xs font-semibold text-[#059669]">
                Hasil musyawarah berhasil disimpan! Lencana Pelaksana Musyawarah Amanah diraih.
              </span>
            ) : (
              <span className="text-xs text-[#4A635A]">
                Simpan lembar kerja untuk mencatat progres & meraih lencana kelompok.
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#065F46] text-[#FAF7F0] hover:bg-[#043927] transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#D4AF37]" />
              <span>Simpan Hasil Musyawarah</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

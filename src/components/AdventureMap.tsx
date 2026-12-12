import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp, Lock, MapPin } from 'lucide-react';
import { MosqueWorld3D } from '../three/MosqueWorld3D';
import { AppLocationId } from '../types/falakuna';
import { useProgress } from '../context/ProgressContext';
import { audioEngine } from '../utils/audioEngine';

interface AdventureMapProps {
  onNavigate: (loc: AppLocationId) => void;
  embedded?: boolean;
}

const LOCATIONS: {
  id: AppLocationId;
  code: string;
  title: string;
  activity: string;
}[] = [
  {
    id: 'masjid',
    code: 'Lokasi 1',
    title: 'Halaman Masjid',
    activity: 'Visualisasi 3D objek nyata (Beduk, Kubah, Menara) & Galeri Matematika Islami',
  },
  {
    id: 'taman',
    code: 'Lokasi 2',
    title: 'Taman Ilmu',
    activity: '4 Misi Petualangan Mandiri dengan pengamatan 3D & perhitungan berhadiah lencana',
  },
  {
    id: 'lab',
    code: 'Lokasi 3',
    title: 'Laboratorium Geometri',
    activity: 'Eksperimen 3D interaktif: putar, jaring-jaring, penampang, & garis ukuran',
  },
  {
    id: 'musyawarah',
    code: 'Lokasi 4',
    title: 'Ruang Musyawarah',
    activity: 'Tantangan Kelompok (3–5 siswa) Ekspedisi Geometri Masjid & lembar kerja digital',
  },
  {
    id: 'gerbang',
    code: 'Lokasi 5',
    title: 'Gerbang Pengetahuan',
    activity: '5 Permainan Matematika Interaktif (TTS, Cocokkan, Susun, Tebak 3D, Hitung Cepat)',
  },
];

export const AdventureMap: React.FC<AdventureMapProps> = ({
  onNavigate,
  embedded = false,
}) => {
  const { state, isMeetingUnlocked } = useProgress();
  const [focusedLoc, setFocusedLoc] = useState<AppLocationId>('masjid');
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const selectedMeta = LOCATIONS.find((l) => l.id === focusedLoc) || LOCATIONS[0];
  const p3Locked = !isMeetingUnlocked(3);

  const handleSelectWaypoint = (id: AppLocationId) => {
    audioEngine.playClick();
    setFocusedLoc(id);
  };

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#BFE3FA] ${
        embedded
          ? 'h-[560px] rounded-2xl border-2 border-[#D4A12A] shadow-md'
          : 'h-[calc(100vh-62px)] min-h-[540px]'
      }`}
    >
      {/* Interactive 3D Map Viewport */}
      <div className="absolute inset-0 z-0">
        <MosqueWorld3D
          mode="map"
          selectedLocation={focusedLoc}
          onSelectLocation={(id) => {
            audioEngine.playClick();
            if (embedded) {
              setFocusedLoc(id);
            } else {
              onNavigate(id);
            }
          }}
        />
      </div>

      {/* Top-Left Minimal Context Header */}
      <div className="falakuna-dialogue-box absolute top-4 left-4 z-10 max-w-md rounded-2xl px-4 py-3 space-y-2">
        <div>
          <p className="text-xs font-bold text-[#085A3F]">
            Peta Dunia Petualangan 3D · Klik penanda emas atau pilih lokasi
          </p>
          <h1 className="text-lg font-bold text-[#043927] mt-0.5">
            Kawasan Masjid Falakuna
          </h1>
        </div>
        {!embedded && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onNavigate('materi');
              }}
              className="falakuna-btn-emerald inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-full text-white cursor-pointer"
            >
              <span>Mulai Materi: Tabung</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#FFE066]" />
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onNavigate('gerbang');
              }}
              className="falakuna-ribbon-gold inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-full text-[#043927] cursor-pointer"
            >
              <span>Mainkan 6 Game</span>
            </button>
          </div>
        )}
      </div>

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[min(960px,95vw)] flex flex-col items-center">
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            setDockCollapsed((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-t-lg bg-[#043927] text-[#FAF7F0] border border-b-0 border-[#C59B27]/60 cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Tampilkan Peta Lokasi</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Sembunyikan Panel</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="w-full bg-[#FAF7F0]/96 border border-[#C59B27]/60 rounded-2xl p-3.5 shadow-xl space-y-3">
            {/* Location Selector Row */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {LOCATIONS.map((loc) => {
                const isActive = focusedLoc === loc.id;
                const visited = state.visitedLocations.includes(loc.id);
                const locked = loc.id === 'musyawarah' && p3Locked;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleSelectWaypoint(loc.id)}
                    className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#065F46] text-[#FAF7F0] border-[#043927]'
                        : locked
                          ? 'bg-[#F3EDE0]/80 text-[#354F46] border-[#D9CEB8]'
                          : 'bg-[#FDFBF7] text-[#11241E] border-[#D9CEB8] hover:bg-[#F3EDE0]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px]">
                      <span className={isActive ? 'text-[#D4AF37]' : 'text-[#4A635A]'}>
                        {loc.code}
                      </span>
                      {locked ? (
                        <Lock className={`w-3.5 h-3.5 ${isActive ? 'text-[#D4AF37]' : 'text-[#8E680A]'}`} />
                      ) : visited ? (
                        <CheckCircle2
                          className={`w-3.5 h-3.5 ${
                            isActive ? 'text-[#D4AF37]' : 'text-[#059669]'
                          }`}
                        />
                      ) : null}
                    </div>
                    <p className="text-xs font-semibold truncate mt-0.5">{loc.title}</p>
                  </button>
                );
              })}
            </div>

            {/* Active Location Action Strip */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#D9CEB8]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#065F46] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#043927]">
                    {selectedMeta.code}: {selectedMeta.title}
                  </p>
                  <p className="text-xs text-[#4A635A]">{selectedMeta.activity}</p>
                </div>
              </div>
              {!embedded && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    onNavigate(selectedMeta.id);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#065F46] text-[#FAF7F0] hover:bg-[#043927] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Masuki {selectedMeta.title}</span>
                  <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

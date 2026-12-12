import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Eye,
  Layers,
  Lock,
  Maximize2,
  RotateCcw,
  Ruler,
  Sparkles,
} from 'lucide-react';
import { GeometryExplorer3D } from '../three/GeometryExplorer3D';
import { SHAPE_SPECS } from '../data/mathContent';
import { ISLAMIC_GALLERY_ITEMS } from '../data/islamicContent';
import { useProgress } from '../context/ProgressContext';
import { AppLocationId, MeetingNumber, ShapeType, SolidPartId } from '../types/falakuna';
import { audioEngine } from '../utils/audioEngine';

interface HalamanMasjidProps {
  initialShape?: ShapeType;
  onNavigate?: (
    loc: AppLocationId,
    options?: { shape?: ShapeType; meeting?: MeetingNumber; missionId?: string }
  ) => void;
}

const SHAPE_MEETING_META: Record<ShapeType, { tag: string; meeting: MeetingNumber }> = {
  tabung: { tag: 'Pertemuan 1 · Tabung', meeting: 1 },
  setengah_bola: { tag: 'Pertemuan 2 · ½ Bola', meeting: 2 },
  kerucut: { tag: 'Pertemuan 2 · Kerucut', meeting: 2 },
  gabungan: { tag: 'Pertemuan 3 · Gabungan', meeting: 3 },
};

export const HalamanMasjid: React.FC<HalamanMasjidProps> = ({
  initialShape,
  onNavigate,
}) => {
  const { isShapeUnlocked, markShapeExplored } = useProgress();

  const [activeShape, setActiveShape] = useState<ShapeType>(() =>
    initialShape && isShapeUnlocked(initialShape) ? initialShape : 'tabung'
  );
  const [infoTab, setInfoTab] = useState<'unsur' | 'rumus' | 'contoh'>('unsur');
  const [showNet, setShowNet] = useState(false);
  const [showCross, setShowCross] = useState(false);
  const [showDims, setShowDims] = useState(true);
  const [explode, setExplode] = useState(0);
  const [compareSphere, setCompareSphere] = useState(false);
  const [selectedPartLabel, setSelectedPartLabel] = useState<string | null>(null);
  const [highlightedPart, setHighlightedPart] = useState<SolidPartId | null>(null);
  const [resetCam, setResetCam] = useState(0);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialShape && isShapeUnlocked(initialShape)) {
      setActiveShape(initialShape);
    }
  }, [initialShape]);

  useEffect(() => {
    markShapeExplored(activeShape);
  }, [activeShape]);

  const spec = SHAPE_SPECS[activeShape];
  const defaultParams =
    activeShape === 'tabung'
      ? { r: 35, t: 100 }
      : activeShape === 'setengah_bola'
        ? { r: 7, t: 7 }
        : activeShape === 'kerucut'
          ? { r: 7, t: 24 }
          : { r: 7, t: 10 };

  const handleSelectShape = (s: ShapeType) => {
    if (!isShapeUnlocked(s)) return;
    audioEngine.playClick();
    setActiveShape(s);
    setShowNet(false);
    setShowCross(false);
    setExplode(0);
    setCompareSphere(false);
    setSelectedPartLabel(null);
    setHighlightedPart(null);
  };

  return (
    <div className="space-y-6">
      {/* Crisp Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#065F46]">
            {SHAPE_MEETING_META[activeShape].tag} · Eksplorasi Objek Nyata
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#043927]">
            Halaman Masjid & Geometri 3D
          </h1>
        </div>

        {onNavigate && (
          <button
            type="button"
            onClick={() =>
              onNavigate('taman', {
                meeting: SHAPE_MEETING_META[activeShape].meeting,
                shape: activeShape,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl bg-[#C59B27] text-[#043927] hover:bg-[#D4AF37] transition-colors self-start sm:self-auto cursor-pointer"
          >
            <span>Lanjut ke Misi Pertemuan {SHAPE_MEETING_META[activeShape].meeting}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 4-Shape Selector Tabs with Sequential Locks */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-[#F3EDE0] border border-[#D9CEB8] rounded-xl">
        {(
          [
            { id: 'tabung', label: 'P1 · Beduk Tabung' },
            { id: 'setengah_bola', label: 'P2 · Kubah ½ Bola' },
            { id: 'kerucut', label: 'P2 · Kerucut & Menara' },
            { id: 'gabungan', label: 'P3 · Bangunan Gabungan' },
          ] as { id: ShapeType; label: string }[]
        ).map((tab) => {
          const unlocked = isShapeUnlocked(tab.id);
          const active = activeShape === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              disabled={!unlocked}
              onClick={() => handleSelectShape(tab.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                !unlocked
                  ? 'text-[#354F46]/60 cursor-not-allowed'
                  : active
                    ? 'bg-[#065F46] text-[#FAF7F0] shadow-sm cursor-pointer'
                    : 'text-[#0E221B] hover:bg-[#FAF7F0]/70 cursor-pointer'
              }`}
            >
              {!unlocked && <Lock className="w-3.5 h-3.5 text-[#8E680A]" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Interactive 3D & Concise Tabbed Explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: 3D Viewport & Controls */}
        <div className="lg:col-span-7 flex flex-col bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl overflow-hidden">
          <div className="relative h-[380px] sm:h-[460px] w-full bg-[#F5EFE2]">
            <GeometryExplorer3D
              shape={activeShape}
              radiusParam={defaultParams.r}
              heightParam={defaultParams.t}
              explodeAmount={explode}
              showNet={showNet}
              showCrossSection={showCross}
              showDimensions={showDims}
              compareFullSphere={compareSphere}
              highlightedPart={highlightedPart}
              resetCameraNonce={resetCam}
              onPartClick={(partId, label) => {
                setHighlightedPart(partId);
                setSelectedPartLabel(label);
              }}
            />

            <div className="absolute top-3 left-3 bg-[#FAF7F0]/95 border border-[#D9CEB8] rounded-lg px-3 py-1.5 pointer-events-none">
              <p className="text-[11px] font-semibold text-[#065F46]">
                {SHAPE_MEETING_META[activeShape].tag}
              </p>
              <p className="text-sm font-bold text-[#043927]">{spec.objectName}</p>
            </div>

            {selectedPartLabel && (
              <div className="absolute bottom-3 left-3 bg-[#043927]/94 text-[#FAF7F0] border border-[#C59B27]/60 rounded-lg px-3.5 py-1.5 text-xs">
                Bagian: <strong className="text-[#D4AF37]">{selectedPartLabel}</strong>
              </div>
            )}
          </div>

          <div className="p-3.5 bg-[#FAF7F0] border-t border-[#D9CEB8] flex flex-wrap items-center gap-2">
            {(activeShape === 'tabung' || activeShape === 'kerucut') && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setShowNet((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                  showNet
                    ? 'bg-[#065F46] text-[#FAF7F0] border-[#043927]'
                    : 'bg-[#FDFBF7] text-[#0E221B] border-[#D9CEB8] hover:bg-[#F3EDE0]'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>{showNet ? 'Tutup Jaring' : 'Jaring-Jaring'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setExplode((v) => (v > 0 ? 0 : 0.85));
                setShowNet(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                explode > 0
                  ? 'bg-[#065F46] text-[#FAF7F0] border-[#043927]'
                  : 'bg-[#FDFBF7] text-[#0E221B] border-[#D9CEB8] hover:bg-[#F3EDE0]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{explode > 0 ? 'Satukan' : 'Pisahkan'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setShowCross((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                showCross
                  ? 'bg-[#065F46] text-[#FAF7F0] border-[#043927]'
                  : 'bg-[#FDFBF7] text-[#0E221B] border-[#D9CEB8] hover:bg-[#F3EDE0]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Penampang</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setShowDims((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                showDims
                  ? 'bg-[#C59B27] text-[#043927] border-[#8E680A]'
                  : 'bg-[#FDFBF7] text-[#0E221B] border-[#D9CEB8] hover:bg-[#F3EDE0]'
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>Ukuran</span>
            </button>

            {activeShape === 'setengah_bola' && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setCompareSphere((v) => !v);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                  compareSphere
                    ? 'bg-[#065F46] text-[#FAF7F0] border-[#043927]'
                    : 'bg-[#FDFBF7] text-[#0E221B] border-[#D9CEB8] hover:bg-[#F3EDE0]'
                }`}
              >
                {compareSphere ? '½ Bola Saja' : 'Banding Bola Penuh'}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setResetCam((c) => c + 1);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[#D9CEB8] text-[#354F46] hover:bg-[#F3EDE0] ml-auto cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Right: Clean Tabbed Reference Card */}
        <div className="lg:col-span-5 bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#043927]">{spec.title}</h2>
              <p className="text-xs sm:text-sm text-[#354F46] mt-0.5">{spec.subtitle}</p>
            </div>

            {/* Clean 3-tab Switch */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F3EDE0]">
              {(
                [
                  { id: 'unsur', label: 'Unsur 3D' },
                  { id: 'rumus', label: 'Rumus Inti' },
                  { id: 'contoh', label: 'Contoh Hitung' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setInfoTab(t.id);
                  }}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    infoTab === t.id
                      ? 'bg-[#065F46] text-[#FAF7F0]'
                      : 'text-[#0E221B] hover:bg-white/60'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {infoTab === 'unsur' && (
              <div className="space-y-2.5">
                {spec.parts.map((part) => (
                  <div
                    key={part.name}
                    className="p-3 rounded-xl bg-[#FAF7F0] border border-[#E6DEC9]"
                  >
                    <p className="text-sm font-bold text-[#043927]">{part.name}</p>
                    <p className="text-xs text-[#354F46] mt-0.5 leading-relaxed">
                      {part.description}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {infoTab === 'rumus' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {spec.formulas.map((f) => (
                  <div key={f.label} className="p-3.5 rounded-xl bg-[#043927] text-[#FAF7F0]">
                    <p className="text-xs text-[#D4AF37] font-medium">{f.label}</p>
                    <p className="font-math text-sm font-semibold mt-1">{f.expr}</p>
                  </div>
                ))}
              </div>
            )}

            {infoTab === 'contoh' && (
              <div className="space-y-2.5">
                <p className="text-sm font-bold text-[#043927]">{spec.exampleTitle}</p>
                <p className="text-xs text-[#0E221B] bg-[#F3EDE0] p-3 rounded-xl">
                  {spec.exampleGiven}
                </p>
                <ol className="list-decimal list-inside space-y-1 text-xs text-[#0E221B] font-math">
                  {spec.exampleSteps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
                <p className="text-xs font-bold text-[#065F46] bg-[#EBF3EF] p-3 rounded-xl">
                  {spec.exampleAnswer}
                </p>
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#C59B27]/50 text-xs text-[#0E221B]">
            <span className="font-bold text-[#8E680A]">Hikmah: </span>
            {spec.islamicValue}
          </div>
        </div>
      </div>

      {/* Compact Visual Gallery */}
      <section className="space-y-4 pt-4 border-t border-[#D9CEB8]">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#043927]">
          Galeri Geometri Masjid Nusantara
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {ISLAMIC_GALLERY_ITEMS.map((item) => (
            <article
              key={item.id}
              className="flex flex-col bg-[#FDFBF7] border border-[#D9CEB8] rounded-2xl overflow-hidden"
            >
              <div className="aspect-[4/3] w-full bg-[#EBF3EF] overflow-hidden relative">
                {!brokenImages[item.id] ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#043927] text-[#FAF7F0]">
                    <Sparkles className="w-7 h-7 text-[#D4AF37] mb-2" />
                    <p className="font-display text-sm font-semibold">{item.title}</p>
                  </div>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
                <div>
                  <p className="text-[11px] font-bold text-[#065F46]">{item.solidShape}</p>
                  <h3 className="font-display text-base font-bold text-[#043927] mt-0.5">
                    {item.title}
                  </h3>
                </div>
                <div className="space-y-1.5">
                  <div className="px-2.5 py-1.5 rounded-lg bg-[#043927] text-[#D4AF37] font-math text-xs font-semibold">
                    {item.formula}
                  </div>
                  <p className="text-[11px] text-[#8E680A] flex items-start gap-1">
                    <BookOpen className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{item.islamicInsight}</span>
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

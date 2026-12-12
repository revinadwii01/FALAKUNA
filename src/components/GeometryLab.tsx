import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Eye, Layers, Lock, Maximize2, RotateCcw, Ruler } from 'lucide-react';
import { GeometryExplorer3D } from '../three/GeometryExplorer3D';
import { useProgress } from '../context/ProgressContext';
import { ShapeType, SolidPartId } from '../types/falakuna';
import { audioEngine } from '../utils/audioEngine';

export const GeometryLab: React.FC<{ initialShape?: ShapeType; embedded?: boolean }> = ({
  initialShape,
  embedded = false,
}) => {
  const { isShapeUnlocked, markShapeExplored } = useProgress();
  const [shape, setShape] = useState<ShapeType>(() =>
    initialShape && isShapeUnlocked(initialShape) ? initialShape : 'tabung'
  );
  const [radius, setRadius] = useState(shape === 'tabung' ? 14 : 7);
  const [height, setHeight] = useState(
    shape === 'tabung' ? 30 : shape === 'kerucut' ? 24 : 12
  );
  const [explode, setExplode] = useState(0);
  const [showNet, setShowNet] = useState(false);
  const [showCross, setShowCross] = useState(false);
  const [showDims, setShowDims] = useState(true);
  const [compareFull, setCompareFull] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [selectedPart, setSelectedPart] = useState<{ id: SolidPartId; label: string } | null>(null);
  const [resetCam, setResetCam] = useState(0);

  useEffect(() => {
    if (initialShape && isShapeUnlocked(initialShape)) {
      setShape(initialShape);
    }
  }, [initialShape]);

  useEffect(() => {
    markShapeExplored(shape);
  }, [shape]);

  const handleShapeSwitch = (next: ShapeType) => {
    if (!isShapeUnlocked(next)) return;
    audioEngine.playClick();
    setShape(next);
    setShowNet(false);
    setExplode(0);
    setSelectedPart(null);
    if (next === 'tabung') {
      setRadius(14);
      setHeight(30);
    } else if (next === 'setengah_bola') {
      setRadius(7);
      setHeight(7);
    } else if (next === 'kerucut') {
      setRadius(7);
      setHeight(24);
    } else {
      setRadius(7);
      setHeight(12);
    }
  };

  // Live exact math computations (using 22/7 when divisible by 7, else 3.14)
  const calc = useMemo(() => {
    const use22_7 = radius % 7 === 0;
    const piLabel = use22_7 ? '22/7' : '3,14';
    const pi = use22_7 ? 22 / 7 : 3.14;
    const fmt = (n: number) =>
      Number.isInteger(n)
        ? n.toLocaleString('id-ID')
        : n.toLocaleString('id-ID', { maximumFractionDigits: 2 });

    const unit = shape === 'setengah_bola' || shape === 'gabungan' ? 'm' : 'cm';

    if (shape === 'tabung') {
      const lAlas = pi * radius * radius;
      const lSelimut = 2 * pi * radius * height;
      const lTotal = 2 * lAlas + lSelimut;
      const vol = lAlas * height;
      return {
        piLabel,
        unit,
        rows: [
          { label: 'Luas Alas (πr²)', value: `${fmt(lAlas)} ${unit}²` },
          { label: 'Luas Selimut (2πrt)', value: `${fmt(lSelimut)} ${unit}²` },
          { label: 'Luas Permukaan (2πr(r+t))', value: `${fmt(lTotal)} ${unit}²` },
          { label: 'Volume (πr²t)', value: `${fmt(vol)} ${unit}³` },
        ],
      };
    }

    if (shape === 'setengah_bola') {
      const lKubah = 2 * pi * radius * radius;
      const lPadat = 3 * pi * radius * radius;
      const lBola = 4 * pi * radius * radius;
      const volHalf = (2 / 3) * pi * radius * radius * radius;
      return {
        piLabel,
        unit,
        rows: [
          { label: 'Luas Kubah Berongga (2πr²)', value: `${fmt(lKubah)} ${unit}²` },
          { label: 'Luas ½ Bola Padat (3πr²)', value: `${fmt(lPadat)} ${unit}²` },
          { label: 'Luas Bola Penuh (4πr²)', value: `${fmt(lBola)} ${unit}²` },
          { label: 'Volume ½ Bola (⅔πr³)', value: `${fmt(volHalf)} ${unit}³` },
        ],
      };
    }

    if (shape === 'kerucut') {
      const s = Math.sqrt(radius * radius + height * height);
      const lAlas = pi * radius * radius;
      const lSelimut = pi * radius * s;
      const lTotal = lAlas + lSelimut;
      const vol = (1 / 3) * lAlas * height;
      return {
        piLabel,
        unit,
        rows: [
          { label: 'Garis Pelukis s = √(r²+t²)', value: `${fmt(s)} ${unit}` },
          { label: 'Luas Selimut (πrs)', value: `${fmt(lSelimut)} ${unit}²` },
          { label: 'Luas Permukaan (πr(r+s))', value: `${fmt(lTotal)} ${unit}²` },
          { label: 'Volume (⅓πr²t)', value: `${fmt(vol)} ${unit}³` },
        ],
      };
    }

    // Gabungan (Tabung + Setengah Bola)
    const lSelimut = 2 * pi * radius * height;
    const lKubah = 2 * pi * radius * radius;
    const lGabunganLuar = lSelimut + lKubah;
    const vGabungan = pi * radius * radius * height + (2 / 3) * pi * radius * radius * radius;
    return {
      piLabel,
      unit,
      rows: [
        { label: 'Selimut Tabung (2πrt)', value: `${fmt(lSelimut)} ${unit}²` },
        { label: 'Kulit Kubah (2πr²)', value: `${fmt(lKubah)} ${unit}²` },
        { label: 'Luas Luar Tanpa Alas', value: `${fmt(lGabunganLuar)} ${unit}²` },
        { label: 'Volume Total (V₁ + V₂)', value: `${fmt(vGabungan)} ${unit}³` },
      ],
    };
  }, [shape, radius, height]);

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#F5EFE2] ${
        embedded
          ? 'h-[560px] rounded-2xl border-2 border-[#D4A12A] shadow-md'
          : 'h-[calc(100vh-62px)] min-h-[580px]'
      }`}
    >
      {/* Center 100% Unobstructed 3D Viewport */}
      <div className="absolute inset-0 z-0">
        <GeometryExplorer3D
          shape={shape}
          radiusParam={radius}
          heightParam={height}
          explodeAmount={explode}
          showNet={showNet}
          showCrossSection={showCross}
          showDimensions={showDims}
          compareFullSphere={compareFull}
          highlightedPart={selectedPart?.id ?? null}
          resetCameraNonce={resetCam}
          onPartClick={(id, label) => setSelectedPart({ id, label })}
        />
      </div>

      {/* Top-Left Compact Live Formula & Telemetry Card */}
      <div className="absolute top-4 left-4 z-10 w-[min(320px,90vw)] bg-[#FAF7F0]/95 border border-[#C59B27]/60 rounded-xl p-4 shadow-md space-y-2.5">
        <div>
          <p className="text-[11px] font-medium text-[#065F46]">
            Lokasi 3 · Laboratorium Geometri 3D
          </p>
          <h1 className="font-display text-lg font-bold text-[#043927]">
            Eksperimen Bangun Ruang
          </h1>
          <p className="text-[11px] text-[#4A635A] mt-0.5">
            r = {radius} {calc.unit} · t = {height} {calc.unit} · π ≈ {calc.piLabel}
          </p>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-[#E6DEC9]">
          {calc.rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#4A635A]">{row.label}</span>
              <span className="font-math font-semibold text-[#043927] tabular-nums">
                {row.value}
              </span>
            </div>
          ))}
        </div>

        {selectedPart && (
          <div className="px-2.5 py-1.5 rounded-lg bg-[#043927] text-[#FAF7F0] text-[11px]">
            Bagian diklik: <strong className="text-[#D4AF37]">{selectedPart.label}</strong>
          </div>
        )}
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[min(940px,94vw)] flex flex-col items-center">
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
              <span>Tampilkan Kontrol Lab</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Sembunyikan Kontrol</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="w-full bg-[#FAF7F0]/96 border border-[#C59B27]/60 rounded-2xl p-4 shadow-xl space-y-3">
            {/* Row 1: Shape Selector + Action Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5 p-1 bg-[#F3EDE0] rounded-lg">
                {(
                  [
                    { id: 'tabung', label: 'Tabung' },
                    { id: 'setengah_bola', label: 'Setengah Bola' },
                    { id: 'kerucut', label: 'Kerucut' },
                    { id: 'gabungan', label: 'Gabungan' },
                  ] as { id: ShapeType; label: string }[]
                ).map((s) => {
                  const unlocked = isShapeUnlocked(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => handleShapeSwitch(s.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                        !unlocked
                          ? 'text-[#354F46]/50 cursor-not-allowed'
                          : shape === s.id
                            ? 'bg-[#065F46] text-[#FAF7F0] cursor-pointer'
                            : 'text-[#0E221B] hover:bg-white/60 cursor-pointer'
                      }`}
                    >
                      {!unlocked && <Lock className="w-3 h-3 text-[#8E680A]" />}
                      <span>{s.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(shape === 'tabung' || shape === 'kerucut') && (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setShowNet((v) => !v);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      showNet
                        ? 'bg-[#065F46] text-[#FAF7F0] border-[#043927]'
                        : 'bg-[#FDFBF7] text-[#11241E] border-[#D9CEB8]'
                    }`}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Jaring-Jaring</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setShowCross((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                    showCross
                      ? 'bg-[#065F46] text-[#FAF7F0] border-[#043927]'
                      : 'bg-[#FDFBF7] text-[#11241E] border-[#D9CEB8]'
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
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                    showDims
                      ? 'bg-[#C59B27] text-[#043927] border-[#9A7412]'
                      : 'bg-[#FDFBF7] text-[#11241E] border-[#D9CEB8]'
                  }`}
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Garis Ukuran</span>
                </button>

                {shape === 'setengah_bola' && (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setCompareFull((v) => !v);
                    }}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      compareFull
                        ? 'bg-[#065F46] text-[#FAF7F0] border-[#043927]'
                        : 'bg-[#FDFBF7] text-[#11241E] border-[#D9CEB8]'
                    }`}
                  >
                    {compareFull ? 'Bola Penuh' : '½ Bola'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setResetCam((c) => c + 1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#D9CEB8] text-[#4A635A] hover:bg-[#F3EDE0] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Row 2: Parameter Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E6DEC9]">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-[#043927]">Jari-jari (r)</span>
                  <span className="font-math font-semibold text-[#065F46] tabular-nums">
                    {radius} {calc.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={shape === 'tabung' ? 42 : 14}
                  step={1}
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="w-full accent-[#065F46]"
                />
              </div>

              {shape !== 'setengah_bola' && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-[#043927]">Tinggi (t)</span>
                    <span className="font-math font-semibold text-[#065F46] tabular-nums">
                      {height} {calc.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={6}
                    max={shape === 'tabung' ? 100 : 30}
                    step={1}
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value))}
                    className="w-full accent-[#065F46]"
                  />
                </div>
              )}

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-[#043927] flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-[#C59B27]" />
                    <span>Pisahkan Bagian</span>
                  </span>
                  <span className="font-math font-semibold text-[#065F46] tabular-nums">
                    {Math.round(explode * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={explode}
                  onChange={(e) => {
                    setExplode(Number(e.target.value));
                    if (showNet) setShowNet(false);
                  }}
                  className="w-full accent-[#C59B27]"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

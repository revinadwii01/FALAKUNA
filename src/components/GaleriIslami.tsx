import React, { useState } from 'react';
import { BookOpen, Maximize2, Sparkles, X } from 'lucide-react';
import { GalleryItem, ISLAMIC_GALLERY_ITEMS } from '../data/islamicContent';

export const GaleriIslami: React.FC = () => {
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  return (
    <div className="space-y-5">
      <div className="falakuna-btn-emerald rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#FFE066]">Galeri Matematika Islami</p>
          <h1 className="text-2xl font-bold text-white">
            Jejak Bangun Ruang dalam Peradaban Islam
          </h1>
        </div>
        <span className="text-xs font-bold text-[#FFE484]">
          Tabung · Setengah Bola · Kerucut · Gabungan
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {ISLAMIC_GALLERY_ITEMS.map((item) => (
          <article
            key={item.id}
            className="flex flex-col bg-white border-2 border-[#D4A12A] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
          >
            <button
              type="button"
              onClick={() => setSelectedItem(item)}
              className="h-56 w-full bg-gradient-to-b from-[#CBE9FA] to-[#EAF8F1] overflow-hidden relative group cursor-pointer text-left flex items-center justify-center"
              title={`Perbesar ${item.title}`}
            >
              {!brokenImages[item.id] ? (
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  onError={() => setBrokenImages((prev) => ({ ...prev, [item.id]: true }))}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#043927] text-white">
                  <Sparkles className="w-7 h-7 text-[#FFE066] mb-2" />
                  <p className="text-sm font-bold">{item.title}</p>
                </div>
              )}
              <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#043927]/90 border border-[#F2C94C] text-[10px] font-bold text-[#FFE066]">
                {item.category}
              </span>
              <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#043927]/85 border border-[#F2C94C] flex items-center justify-center text-[#FFE066] opacity-90 group-hover:opacity-100">
                <Maximize2 className="w-4 h-4" />
              </span>
            </button>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
              <div>
                <span className="inline-block px-2 py-0.5 rounded bg-[#EAF8F1] text-[11px] font-bold text-[#085A3F]">
                  {item.solidShape}
                </span>
                <h2 className="text-base font-bold text-[#043927] mt-1">{item.title}</h2>
                <p className="text-xs text-[#2B4C40] mt-1 leading-snug">{item.summary}</p>
              </div>
              <div className="space-y-1.5 pt-2 border-t border-[#E2E8F0]">
                <div className="px-2.5 py-1.5 rounded-lg bg-[#043927] text-[#FFE066] text-xs font-bold">
                  {item.formula}
                </div>
                <p className="text-[11px] font-semibold text-[#9A6B06] flex items-start gap-1">
                  <BookOpen className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{item.islamicInsight}</span>
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-[#043927]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white border-2 border-[#F2C94C] rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-[#043927] max-h-[380px] overflow-hidden flex items-center justify-center">
              {!brokenImages[selectedItem.id] ? (
                <img
                  src={selectedItem.image}
                  alt={selectedItem.title}
                  className="w-full max-h-[380px] object-contain"
                />
              ) : (
                <div className="py-16 text-center text-white">
                  <Sparkles className="w-10 h-10 text-[#FFE066] mx-auto mb-2" />
                  <p className="font-bold">{selectedItem.title}</p>
                </div>
              )}
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Tutup pratinjau"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#043927]/90 border border-[#F2C94C] text-[#FFE066] flex items-center justify-center cursor-pointer hover:bg-[#085A3F]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full bg-[#EAF8F1] text-xs font-bold text-[#085A3F]">
                  {selectedItem.solidShape}
                </span>
                <span className="px-3 py-1 rounded-lg bg-[#043927] text-xs font-bold text-[#FFE066]">
                  {selectedItem.formula}
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#043927]">{selectedItem.title}</h3>
              <p className="text-sm text-[#2B4C40] leading-relaxed">{selectedItem.mathDetail}</p>
              <div className="p-3 rounded-xl bg-[#FFFDF7] border border-[#D4A12A] text-xs font-semibold text-[#9A6B06] flex items-start gap-2">
                <BookOpen className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{selectedItem.islamicInsight}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { BookOpen, Sparkles } from 'lucide-react';
import { ISLAMIC_GALLERY_ITEMS } from '../data/islamicContent';

export const GaleriIslami: React.FC = () => {
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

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
            className="flex flex-col bg-white border-2 border-[#D4A12A] rounded-2xl overflow-hidden shadow-sm"
          >
            <div className="aspect-[4/3] w-full bg-[#EAF8F1] overflow-hidden relative">
              {!brokenImages[item.id] ? (
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  onError={() => setBrokenImages((prev) => ({ ...prev, [item.id]: true }))}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#043927] text-white">
                  <Sparkles className="w-7 h-7 text-[#FFE066] mb-2" />
                  <p className="text-sm font-bold">{item.title}</p>
                </div>
              )}
            </div>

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
    </div>
  );
};

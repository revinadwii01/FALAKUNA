import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { GUIDE_ASSETS } from '../data/islamicContent';
import { audioEngine } from '../utils/audioEngine';

interface GuideCharacterProps {
  character: 'rayyan' | 'nadia';
  message: string;
  compact?: boolean;
  onSpeak?: () => void;
}

export const GuideCharacter: React.FC<GuideCharacterProps> = ({
  character,
  message,
  compact = false,
  onSpeak,
}) => {
  const [imgError, setImgError] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const info = GUIDE_ASSETS[character];

  const handleSpeak = () => {
    audioEngine.playClick();
    if (speaking) {
      audioEngine.stopSpeech();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      audioEngine.speak(`${info.name} berkata: ${message}`, true);
      if (onSpeak) onSpeak();
      window.setTimeout(() => setSpeaking(false), Math.min(9000, message.length * 65));
    }
  };

  return (
    <div
      className={`falakuna-dialogue-box flex items-center gap-3.5 rounded-2xl ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      <div
        className={`relative shrink-0 overflow-hidden rounded-full border-2 border-[#D4A12A] bg-[#E6F4EE] shadow-sm ${
          compact ? 'w-12 h-12' : 'w-14 h-14 sm:w-16 sm:h-16'
        }`}
      >
        {!imgError ? (
          <img
            src={info.avatar}
            alt={`${info.name} - ${info.role}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#085A3F] text-white text-xl font-bold">
            {info.fallbackInitial}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div className="inline-flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-[#085A3F] border border-[#F2C94C]/70 text-xs font-bold text-[#FFE484]">
              {info.name}
            </span>
            <span className="text-xs font-semibold text-[#2B4C40]">{info.role}</span>
          </div>
          <button
            type="button"
            onClick={handleSpeak}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg bg-white border border-[#D4A12A] text-[#043927] hover:bg-[#FFF8E7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Putar atau hentikan narasi suara"
          >
            {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{speaking ? 'Stop' : 'Dengar'}</span>
          </button>
        </div>
        <p className="text-xs sm:text-sm font-medium text-[#0A261C] leading-snug">{message}</p>
      </div>
    </div>
  );
};

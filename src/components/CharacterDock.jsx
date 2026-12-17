import React from 'react';
import { CHARACTER_ASSETS } from '../utils/multiplication';

/**
 * CharacterDock renders the 5 generated character sprites for 1-tap selection
 */
export default function CharacterDock({
  selectedCharacter,
  onSelectCharacter,
}) {
  return (
    <div className="w-full px-3 py-1.5 flex items-center justify-around bg-slate-950/60 border-y border-slate-800/80">
      {CHARACTER_ASSETS.map((char) => {
        const isSelected = selectedCharacter === char.src;
        return (
          <button
            key={char.id}
            onClick={() => onSelectCharacter(char.src)}
            className={`relative flex items-center justify-center p-1 rounded-xl transition-all duration-200 cursor-pointer ${
              isSelected
                ? 'bg-sky-500/20 border-2 border-sky-400 scale-105 shadow-[0_0_12px_rgba(56,189,248,0.4)]'
                : 'bg-slate-900/60 border border-slate-800 hover:border-slate-700 opacity-60 hover:opacity-100'
            }`}
          >
            <img
              src={char.src}
              alt={char.name}
              className="h-10 sm:h-11 w-auto object-contain filter drop-shadow select-none pointer-events-none rounded-lg"
            />
          </button>
        );
      })}
    </div>
  );
}

import React from 'react';

export type CharacterKey = 'old' | 'girl-stand' | 'boy-stand' | 'boy-2' | 'girl-2';

const ASSET_MAP: Record<CharacterKey, string> = {
  old: './assets/old.png',
  'girl-stand': './assets/girl-stand.png',
  'boy-stand': './assets/boy-stand.png',
  'boy-2': './assets/boy-2.png',
  'girl-2': './assets/girl-2.png',
};

interface CharacterBubbleProps {
  character: CharacterKey;
  align?: 'left' | 'right';
  bubbleVariant?: 'outline' | 'filled';
  children: React.ReactNode;
  animateType?: 'envelope' | 'sprint' | 'pop';
  className?: string;
}

export const CharacterBubble: React.FC<CharacterBubbleProps> = ({
  character,
  align = 'left',
  bubbleVariant = 'outline',
  children,
  animateType = 'envelope',
  className = '',
}) => {
  const animClass =
    animateType === 'envelope'
      ? 'animate-envelope-zoom'
      : animateType === 'sprint'
      ? 'animate-sprint-enter-right'
      : 'animate-step-pop';

  const bubbleClasses =
    bubbleVariant === 'filled'
      ? 'bg-teal-100/80 border-2 border-teal-400 text-slate-900'
      : 'bg-white border-2 border-teal-400 text-slate-900';

  return (
    <div
      className={`flex items-center gap-4 ${
        align === 'right' ? 'flex-row-reverse' : 'flex-row'
      } ${animClass} ${className}`}
    >
      <img
        src={ASSET_MAP[character]}
        alt=""
        referrerPolicy="no-referrer"
        className="h-28 w-auto shrink-0 object-contain drop-shadow-xs sm:h-32"
      />
      <div
        className={`relative rounded-2xl px-5 py-3.5 text-lg font-medium leading-relaxed shadow-xs sm:text-xl ${bubbleClasses}`}
      >
        {children}
      </div>
    </div>
  );
};

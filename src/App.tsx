import React, { useEffect, useState } from 'react';
import { preloadTurnSound } from './utils/sound';
import { PaperCraftStage } from './components/PaperCraftStage';
import { GalleryAndRuleStage } from './components/GalleryAndRuleStage';
import { QuizJudgeStage } from './components/QuizJudgeStage';
import { QuizAxesStage } from './components/QuizAxesStage';

type AppStage = 'craft' | 'gallery' | 'quiz_judge' | 'quiz_axes';

export default function App() {
  const [currentStage, setCurrentStage] = useState<AppStage>('craft');
  const [outgoingStage, setOutgoingStage] = useState<AppStage | null>(null);
  const [incomingVisible, setIncomingVisible] = useState(true);
  const [sessionKey, setSessionKey] = useState(0);

  useEffect(() => {
    preloadTurnSound();
  }, []);

  const transitionTo = (nextStage: AppStage, incrementSession = false) => {
    setOutgoingStage(currentStage);
    setCurrentStage(nextStage);
    if (incrementSession) {
      setSessionKey((k) => k + 1);
    }
    setIncomingVisible(false);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIncomingVisible(true);
      });
    });

    window.setTimeout(() => {
      setOutgoingStage(null);
    }, 2050);
  };

  const renderStage = (stage: AppStage, keySuffix: string) => {
    switch (stage) {
      case 'craft':
        return (
          <PaperCraftStage
            key={`craft-${sessionKey}-${keySuffix}`}
            onComplete={() => transitionTo('gallery')}
          />
        );
      case 'gallery':
        return (
          <GalleryAndRuleStage
            key={`gallery-${sessionKey}-${keySuffix}`}
            onComplete={() => transitionTo('quiz_judge')}
          />
        );
      case 'quiz_judge':
        return (
          <QuizJudgeStage
            key={`judge-${sessionKey}-${keySuffix}`}
            onComplete={() => transitionTo('quiz_axes')}
          />
        );
      case 'quiz_axes':
        return (
          <QuizAxesStage
            key={`axes-${sessionKey}-${keySuffix}`}
            onRestart={() => transitionTo('craft', true)}
          />
        );
    }
  };

  return (
    <main className="craft-desk-bg relative h-screen w-screen overflow-hidden">
      {/* Outgoing stage fading out over 2s */}
      {outgoingStage && (
        <div
          className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-[2000ms] ease-in-out ${
            incomingVisible ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {renderStage(outgoingStage, 'out')}
        </div>
      )}

      {/* Active incoming stage fading in over 2s */}
      <div
        className={`relative z-20 h-full w-full transition-opacity duration-[2000ms] ease-in-out ${
          incomingVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {renderStage(currentStage, 'in')}
      </div>
    </main>
  );
}

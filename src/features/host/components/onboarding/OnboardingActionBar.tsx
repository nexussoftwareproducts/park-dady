'use client';

import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

interface OnboardingActionBarProps {
  step: number;
  stepError: string;
  onNext: () => void;
  stepLabels: Record<number, string>;
}

export const OnboardingActionBar: React.FC<OnboardingActionBarProps> = ({
  step,
  stepError,
  onNext,
  stepLabels,
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-100 px-5 py-4">
      <div className="max-w-lg mx-auto space-y-2">
        {stepError && (
          <p className="text-xs text-red-500 font-medium text-center bg-red-50 py-1.5 px-3 rounded-lg animate-fadeIn">
            {stepError}
          </p>
        )}
        {step < 8 ? (
          <button
            onClick={onNext}
            className="w-full py-3.5 px-5 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-medium text-sm shadow-sm transition-all flex items-center justify-center gap-2"
          >
            {stepLabels[step]} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            onClick={onNext}
            className="w-full py-3.5 px-5 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-medium text-sm shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" /> Complete verification
          </button>
        )}
      </div>
    </div>
  );
};

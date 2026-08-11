'use client';

import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface OnboardingHeaderProps {
  step: number;
  totalSteps: number;
  onBack: () => void;
}

export const OnboardingHeader: React.FC<OnboardingHeaderProps> = ({
  step,
  totalSteps,
  onBack,
}) => {
  return (
    <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-lg mx-auto px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {step > 1 && (
            <button
              onClick={onBack}
              className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition-colors shrink-0"
              title="Go back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <span className="text-xs font-semibold text-gray-900 tracking-tight">Park Dady Host</span>
        </div>
        <span className="text-xs font-medium text-gray-400">Step {step} of {totalSteps}</span>
      </div>
      {/* Yellow Progress Line */}
      <div className="w-full h-1 bg-gray-100">
        <div style={{ width: `${(step / totalSteps) * 100}%` }} className="h-full bg-yellow-400 transition-all duration-500" />
      </div>
    </div>
  );
};

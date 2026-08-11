'use client';

import React from 'react';
import { ChevronRight, LucideIcon } from 'lucide-react';

interface ProfileMenuItemProps {
  icon: LucideIcon;
  iconBgColor?: string;
  iconTextColor?: string;
  title: string;
  subtitle?: string;
  onClick?: () => void;
  badgeText?: string;
  destructive?: boolean;
}

export const ProfileMenuItem: React.FC<ProfileMenuItemProps> = ({
  icon: Icon,
  iconBgColor = 'bg-gray-100',
  iconTextColor = 'text-gray-800',
  title,
  subtitle,
  onClick,
  badgeText,
  destructive = false,
}) => {
  const bg = destructive ? 'bg-red-50' : iconBgColor;
  const text = destructive ? 'text-red-600' : iconTextColor;

  return (
    <button
      onClick={onClick}
      className={`w-full p-4 flex items-center justify-between text-left transition-colors active:bg-gray-50 ${
        destructive ? 'hover:bg-red-50/50' : 'hover:bg-gray-50/80'
      }`}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div className={`w-9 h-9 rounded-xl ${bg} ${text} flex items-center justify-center shrink-0`}>
          <Icon className="w-4 h-4 stroke-[2.2]" />
        </div>

        <div className="min-w-0">
          <p className={`text-xs font-bold ${destructive ? 'text-red-600' : 'text-gray-900'}`}>{title}</p>
          {subtitle && <p className="text-[11px] text-gray-400 truncate mt-0.5">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {badgeText && (
          <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
            {badgeText}
          </span>
        )}
        <ChevronRight className={`w-4 h-4 ${destructive ? 'text-red-400' : 'text-gray-300'}`} />
      </div>
    </button>
  );
};

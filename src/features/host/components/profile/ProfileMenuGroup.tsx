'use client';

import React from 'react';

interface ProfileMenuGroupProps {
  children: React.ReactNode;
}

export const ProfileMenuGroup: React.FC<ProfileMenuGroupProps> = ({ children }) => {
  return (
    <div className="bg-white rounded-3xl border border-gray-100 divide-y divide-gray-50 shadow-2xs overflow-hidden">
      {children}
    </div>
  );
};

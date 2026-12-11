import React from 'react';
import { WifiOff } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import { useOnlineStatus } from './usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = usePreferences();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-[10px] border border-[#B45309] bg-[#FFFBEB] px-3.5 py-2 text-xs font-semibold text-[#92400E]"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{t.offlineActive}</span>
    </div>
  );
};

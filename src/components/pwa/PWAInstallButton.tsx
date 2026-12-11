import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { usePWAInstall } from './usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const { t } = usePreferences();

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <Button variant="primary" onClick={install}>
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>{t.installApp}</span>
      </Button>
    );
  }

  if (isIOS) {
    return (
      <>
        <Button variant="secondary" onClick={() => setShowIOSGuide(true)}>
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{t.installApp}</span>
        </Button>
        <Dialog
          open={showIOSGuide}
          title="Install Offline App on iOS"
          onClose={() => setShowIOSGuide(false)}
        >
          <p className="text-base text-[#334155]">
            1. Tap the <strong>Share</strong> icon in Safari. <br />
            2. Choose <strong>Add to Home Screen</strong> to save Gursha Studio for offline classroom use.
          </p>
        </Dialog>
      </>
    );
  }

  return (
    <span className="text-xs font-medium text-[#475569] whitespace-nowrap shrink-0">
      {t.offlineReady}
    </span>
  );
};

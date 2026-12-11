import React from 'react';
import { CheckCircle2, Download } from 'lucide-react';
import { Button } from './Button';

export interface SaveConfirmationProps {
  title: string;
  description: string;
  downloadLabel?: string;
  onDownloadAgain?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export const SaveConfirmation: React.FC<SaveConfirmationProps> = ({
  title,
  description,
  downloadLabel,
  onDownloadAgain,
  secondaryLabel,
  onSecondary,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-[12px] border border-[#047857] bg-[#ECFDF5] p-5 text-[#065F46]"
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="h-6 w-6 shrink-0 text-[#065F46]" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold">{title}</h3>
          <p className="mt-1 text-sm leading-relaxed">{description}</p>
          {(onDownloadAgain || onSecondary) && (
            <div className="mt-4 flex flex-wrap gap-3">
              {onDownloadAgain && downloadLabel && (
                <Button variant="secondary" onClick={onDownloadAgain}>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{downloadLabel}</span>
                </Button>
              )}
              {onSecondary && secondaryLabel && (
                <Button variant="ghost" onClick={onSecondary}>
                  {secondaryLabel}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

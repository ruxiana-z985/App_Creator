import React from 'react';
import { AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { Button } from './Button';

export type MessageSeverity = 'error' | 'warning' | 'info';

export interface ErrorMessageProps {
  severity?: MessageSeverity;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  actionTestId?: string;
}

/**
 * Accessible alert message: always pairs colour with explicit icon + text label.
 * Never uses thick left accent bars (border-l-4) — uses subtle all-around border.
 */
export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  severity = 'error',
  title,
  message,
  actionLabel,
  onAction,
  actionTestId,
}) => {
  const styles: Record<MessageSeverity, { bg: string; border: string; text: string; icon: React.ReactNode }> = {
    error: {
      bg: 'bg-[#FEF2F2]',
      border: 'border-[#B91C1C]',
      text: 'text-[#991B1B]',
      icon: <AlertCircle className="h-5 w-5 shrink-0 text-[#991B1B]" aria-hidden="true" />,
    },
    warning: {
      bg: 'bg-[#FFFBEB]',
      border: 'border-[#B45309]',
      text: 'text-[#92400E]',
      icon: <AlertTriangle className="h-5 w-5 shrink-0 text-[#92400E]" aria-hidden="true" />,
    },
    info: {
      bg: 'bg-[#EFF6FF]',
      border: 'border-[#1D4ED8]',
      text: 'text-[#1E3A8A]',
      icon: <Info className="h-5 w-5 shrink-0 text-[#1E3A8A]" aria-hidden="true" />,
    },
  };

  const current = styles[severity];

  return (
    <div
      role={severity === 'error' ? 'alert' : 'status'}
      className={`rounded-[10px] border p-4 ${current.bg} ${current.border} ${current.text}`}
    >
      <div className="flex items-start gap-3">
        {current.icon}
        <div className="flex-1 min-w-0">
          <p className="text-base font-bold">{title}</p>
          <p className="mt-1 text-sm">{message}</p>
          {actionLabel && onAction && (
            <div className="mt-3">
              <Button variant="secondary" onClick={onAction} data-testid={actionTestId}>
                {actionLabel}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Loader2 } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  fullWidth?: boolean;
  customAccentHex?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  loading = false,
  disabled = false,
  fullWidth = false,
  customAccentHex,
  children,
  className = '',
  type = 'button',
  ...rest
}) => {
  const { reducedMotion } = usePreferences();
  const isInactive = disabled || loading;

  const base = [
    'inline-flex items-center justify-center gap-2',
    'min-h-[44px] px-5 py-2.5 rounded-[10px]',
    'text-base font-semibold leading-none whitespace-nowrap shrink-0',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]',
    reducedMotion ? 'transition-none' : 'transition-colors duration-150 ease-out active:translate-y-[0.5px]',
    fullWidth ? 'w-full' : '',
  ].join(' ');

  const variantClasses: Record<ButtonVariant, string> = {
    primary: isInactive
      ? 'bg-[#E2E8F0] text-[#475569] border border-[#CBD5E1] cursor-not-allowed'
      : 'bg-[#1E40AF] text-white border border-transparent hover:bg-[#1E3A8A] active:bg-[#172554] cursor-pointer',
    secondary: isInactive
      ? 'bg-[#E2E8F0] text-[#475569] border border-[#CBD5E1] cursor-not-allowed'
      : 'bg-white text-[#0F172A] border border-[#64748B] hover:bg-[#EEF2F6] active:bg-[#E2E8F0] cursor-pointer',
    ghost: isInactive
      ? 'bg-transparent text-[#475569] cursor-not-allowed'
      : 'bg-transparent text-[#1E40AF] border border-transparent hover:bg-[#EFF6FF] active:bg-[#DBEAFE] cursor-pointer',
    danger: isInactive
      ? 'bg-[#E2E8F0] text-[#475569] border border-[#CBD5E1] cursor-not-allowed'
      : 'bg-[#991B1B] text-white border border-transparent hover:bg-[#7F1D1D] active:bg-[#450A0A] cursor-pointer',
  };

  const inlineStyle =
    variant === 'primary' && customAccentHex && !isInactive
      ? { backgroundColor: customAccentHex }
      : undefined;

  return (
    <button
      type={type}
      disabled={isInactive}
      aria-busy={loading || undefined}
      style={inlineStyle}
      className={`${base} ${variantClasses[variant]} ${className}`}
      {...rest}
    >
      {loading && (
        <Loader2
          className={`h-4 w-4 shrink-0 ${reducedMotion ? '' : 'animate-spin'}`}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </button>
  );
};

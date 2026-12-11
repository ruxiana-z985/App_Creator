import React, { useId, useState } from 'react';

export interface TooltipProps {
  text: string;
  children: React.ReactElement<{ 'aria-describedby'?: string }>;
}

export const Tooltip: React.FC<TooltipProps> = ({ text, children }) => {
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setVisible(false);
      }}
    >
      {React.cloneElement(children, {
        'aria-describedby': visible ? tooltipId : undefined,
      })}
      {visible && (
        <div
          id={tooltipId}
          role="tooltip"
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-40 w-max max-w-xs rounded-[8px] bg-[#0F172A] px-3 py-2 text-xs font-medium text-white shadow-sm"
        >
          {text}
        </div>
      )}
    </div>
  );
};

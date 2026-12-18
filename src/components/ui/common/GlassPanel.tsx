import type { ReactNode } from 'react';

interface GlassPanelProps {
  children: ReactNode;
  className?: string;
  accentColor?: string;
}

/**
 * Reusable futuristic translucent glassmorphic HUD container with subtle corner accents.
 */
export function GlassPanel({
  children,
  className = '',
  accentColor = '#22d3ee',
}: GlassPanelProps) {
  return (
    <div
      className={`relative rounded-xl border border-slate-700/60 bg-slate-950/75 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.6)] ${className}`}
      style={{
        boxShadow: `0 8px 32px rgba(2, 6, 23, 0.72), inset 0 1px 0 rgba(255,255,255,0.06)`,
      }}
    >
      {/* Subtle top-left & bottom-right cyber corner accents */}
      <span
        className="pointer-events-none absolute -top-px -left-px h-2.5 w-2.5 rounded-tl-xl border-t-2 border-l-2"
        style={{ borderColor: accentColor }}
      />
      <span
        className="pointer-events-none absolute -bottom-px -right-px h-2.5 w-2.5 rounded-br-xl border-b-2 border-r-2"
        style={{ borderColor: accentColor }}
      />
      {children}
    </div>
  );
}

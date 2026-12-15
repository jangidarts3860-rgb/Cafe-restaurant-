import React from 'react';

export interface StatusBadgeProps {
  status: 'active' | 'warning' | 'error' | 'neutral' | 'info';
  label: string;
  pulse?: boolean;
}

/**
 * Accessible Status Badge with live status pulsing indicator.
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label, pulse = false }) => {
  const styles = {
    active: {
      bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      dot: 'bg-emerald-400'
    },
    warning: {
      bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      dot: 'bg-amber-400'
    },
    error: {
      bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      dot: 'bg-rose-400'
    },
    info: {
      bg: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      dot: 'bg-blue-400'
    },
    neutral: {
      bg: 'bg-white/5 text-neutral-300 border-white/10',
      dot: 'bg-neutral-400'
    }
  }[status];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${styles.bg}`}>
      <span className="relative flex h-2 w-2">
        {pulse && (
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${styles.dot}`} />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${styles.dot}`} />
      </span>
      <span>{label}</span>
    </span>
  );
};

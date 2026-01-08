import type { ReactNode } from 'react';
import clsx from 'clsx';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export const Card = ({ children, className, hover = false }: CardProps) => {
  return (
    <div
      className={clsx(
        'bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-slate-900/60 backdrop-blur-xl border border-cyan-500/20 rounded-2xl p-6 shadow-2xl shadow-cyan-900/10',
        hover && 'hover:border-cyan-400/40 hover:from-slate-800/70 hover:via-slate-800/50 hover:to-slate-900/70 transition-all duration-300 hover:shadow-cyan-500/20 hover:scale-[1.02]',
        className
      )}
    >
      {children}
    </div>
  );
};


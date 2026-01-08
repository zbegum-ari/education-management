import clsx from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge = ({ children, variant = 'primary', size = 'md', className }: BadgeProps) => {
  const variants = {
    primary: 'bg-gradient-to-r from-cyan-600/30 to-blue-600/30 text-cyan-300 border-cyan-500/30',
    success: 'bg-gradient-to-r from-emerald-600/30 to-teal-600/30 text-emerald-300 border-emerald-500/30',
    warning: 'bg-gradient-to-r from-amber-600/30 to-yellow-600/30 text-amber-300 border-amber-500/30',
    danger: 'bg-gradient-to-r from-rose-600/30 to-pink-600/30 text-rose-300 border-rose-500/30',
    info: 'bg-gradient-to-r from-indigo-600/30 to-purple-600/30 text-indigo-300 border-indigo-500/30',
  };

  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center font-medium rounded-full border shadow-md',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </span>
  );
};


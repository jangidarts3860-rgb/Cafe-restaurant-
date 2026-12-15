import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'obsidian' | 'glass' | 'monochrome' | 'outline';
  interactive?: boolean;
}

/**
 * Primitive Card component enforcing 8px spatial rhythm and brand archetypes.
 */
export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ variant = 'obsidian', interactive = false, className = '', children, ...props }, ref) => {
    const variantStyles = {
      obsidian: 'bg-neutral-900 border border-neutral-800 text-neutral-100',
      glass: 'bg-white/5 backdrop-blur-md border border-white/10 text-white',
      monochrome: 'bg-neutral-950 border border-neutral-800 text-white',
      outline: 'bg-transparent border border-neutral-800 text-neutral-200',
    };

    const interactiveStyles = interactive
      ? 'hover:border-neutral-600 hover:scale-[1.005] cursor-pointer active:scale-[0.995] focus-visible:ring-2 focus-visible:ring-white'
      : '';

    const baseStyles =
      'rounded-xl p-6 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-sm';

    return (
      <div
        ref={ref}
        tabIndex={interactive ? 0 : undefined}
        className={`${baseStyles} ${variantStyles[variant]} ${interactiveStyles} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

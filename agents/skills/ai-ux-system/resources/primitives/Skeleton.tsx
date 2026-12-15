import React from 'react';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
}

/**
 * Accessible Skeleton Loader Primitive to eliminate Cumulative Layout Shift (CLS)
 * during asynchronous data fetching.
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  width,
  height,
  className = '',
  style,
  ...props
}) => {
  const variantStyles = {
    text: 'h-4 w-full rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-xl',
    card: 'rounded-2xl border border-white/5 p-6'
  }[variant];

  return (
    <div
      role="status"
      aria-label="Loading..."
      className={`
        animate-pulse bg-neutral-800/60 border border-white/5
        ${variantStyles}
        ${className}
      `}
      style={{
        width: width !== undefined ? width : undefined,
        height: height !== undefined ? height : undefined,
        ...style
      }}
      {...props}
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};

import React from 'react';

export interface MotionContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  animation?: 'fadeIn' | 'slideUp' | 'scaleUp' | 'none';
  interactive?: boolean;
  glowOnHover?: boolean;
}

/**
 * Accessible Micro-Gesture & Spring Physics Container Primitive (v4.0)
 * Enforces spring physics transitions: cubic-bezier(0.16, 1, 0.3, 1)
 * and micro-gesture feedback (active press scaling, hover elevation).
 */
export const MotionContainer: React.FC<MotionContainerProps> = ({
  animation = 'slideUp',
  interactive = true,
  glowOnHover = false,
  children,
  className = '',
  ...props
}) => {
  const animationClasses = {
    fadeIn: 'animate-fadeIn',
    slideUp: 'animate-slideUp',
    scaleUp: 'animate-scaleUp',
    none: ''
  }[animation];

  const interactiveClasses = interactive
    ? 'hover:-translate-y-0.5 hover:scale-[1.01] active:scale-[0.98] cursor-pointer'
    : '';

  const glowClasses = glowOnHover
    ? 'hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/10'
    : '';

  return (
    <div
      className={`
        bg-neutral-900 border border-white/10 rounded-2xl p-6 text-neutral-100
        transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]
        will-change-transform
        ${animationClasses}
        ${interactiveClasses}
        ${glowClasses}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

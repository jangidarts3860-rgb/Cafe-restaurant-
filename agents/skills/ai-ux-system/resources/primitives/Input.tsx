import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

/**
 * Accessible Input Primitive enforcing WCAG 2.2 touch height (min-h-[44px]),
 * 8px spatial margins, clear microcopy helper/error states, and focus-visible rings.
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, helperText, errorMessage, leftIcon, rightIcon, id, className = '', disabled, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    const helperId = `${inputId}-helper`;
    const errorId = `${inputId}-error`;

    const hasError = Boolean(errorMessage);

    return (
      <div className="flex flex-col gap-1.5 w-full text-left font-sans">
        {label && (
          <label htmlFor={inputId} className="text-xs font-medium text-neutral-300 flex items-center justify-between">
            <span>{label}</span>
            {props.required && <span className="text-rose-400 text-[10px] uppercase font-semibold tracking-wider">Required</span>}
          </label>
        )}

        <div className="relative flex items-center w-full">
          {leftIcon && (
            <div className="absolute left-3.5 flex items-center pointer-events-none text-neutral-400">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={hasError}
            aria-describedby={hasError ? errorId : helperText ? helperId : undefined}
            className={`
              w-full min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm bg-neutral-900 border text-neutral-100 placeholder-neutral-500
              transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950
              disabled:opacity-50 disabled:cursor-not-allowed
              ${leftIcon ? 'pl-10' : ''}
              ${rightIcon ? 'pr-10' : ''}
              ${hasError 
                ? 'border-rose-500/80 bg-rose-500/5 focus-visible:ring-rose-500' 
                : 'border-white/10 hover:border-white/20'
              }
              ${className}
            `}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-3.5 flex items-center text-neutral-400">
              {rightIcon}
            </div>
          )}
        </div>

        {/* Microcopy Helper and Error States */}
        {hasError ? (
          <p id={errorId} className="text-xs text-rose-400 flex items-center gap-1 font-normal animate-fadeIn">
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{errorMessage}</span>
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-neutral-400 font-normal">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';

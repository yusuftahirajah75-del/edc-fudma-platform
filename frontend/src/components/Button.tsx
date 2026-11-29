import React from 'react';
import { cn } from '../lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'danger' | 'ghost' | 'link' | 'gold-outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      leftIcon,
      rightIcon,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg active:scale-[0.98]';

    const variants = {
      primary:
        'bg-fudma-green-700 text-white hover:bg-fudma-green-800 focus:ring-fudma-green-500 shadow-sm hover:shadow',
      secondary:
        'bg-fudma-gold text-fudma-green-950 font-semibold hover:bg-fudma-gold-light focus:ring-fudma-gold shadow-sm',
      accent:
        'bg-fudma-blue text-white hover:bg-blue-700 focus:ring-blue-500 shadow-sm',
      outline:
        'border border-slate-300 bg-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus:ring-fudma-green-500 shadow-sm',
      danger:
        'bg-fudma-red text-white hover:bg-red-700 focus:ring-red-500 shadow-sm',
      ghost:
        'bg-transparent text-slate-700 hover:bg-slate-100 focus:ring-slate-300',
      link:
        'bg-transparent text-fudma-green-700 hover:underline p-0 focus:ring-0',
      'gold-outline':
        'border-2 border-amber-400 bg-fudma-green-900/60 text-white font-bold hover:bg-amber-400 hover:text-fudma-green-950 hover:border-amber-400 shadow-md hover:shadow-amber-400/25',
    };

    const sizes = {
      sm: 'text-xs px-3 py-1.5 gap-1.5',
      md: 'text-sm px-4 py-2.5 gap-2',
      lg: 'text-base px-6 py-3 gap-2.5',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
        {!isLoading && leftIcon && <span>{leftIcon}</span>}
        <span>{children}</span>
        {!isLoading && rightIcon && <span>{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';


import React from 'react';
import { motion } from 'framer-motion';

import type { HTMLMotionProps } from 'framer-motion';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children' | 'className'> {
  variant?: ButtonVariant;
  children: React.ReactNode;
  className?: string;
}

const baseStyles =
  'inline-flex items-center justify-center rounded-lg px-6 py-3 font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-dark disabled:opacity-50 disabled:pointer-events-none';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-[#0d0d0d] hover:bg-secondary hover:shadow-[0_0_15px_rgba(0,153,255,0.5)]',
  secondary: 'border-2 border-primary text-primary hover:bg-primary/10',
  ghost: 'text-white hover:bg-white/10',
};

// Shared with links that must look like a Button without nesting a <button> inside an <a>.
export const buttonClasses = (variant: ButtonVariant = 'primary', className = '') =>
  `${baseStyles} ${variants[variant]} ${className}`;

export const buttonMotion = {
  whileHover: { scale: 1.05, filter: 'brightness(1.1)' },
  whileTap: { scale: 0.95 },
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', children, className = '', ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        {...buttonMotion}
        className={buttonClasses(variant, className)}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);
Button.displayName = 'Button';

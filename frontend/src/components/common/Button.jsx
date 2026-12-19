import React from 'react';
import { motion } from 'framer-motion';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  isLoading = false,
  onClick,
  className = '',
  icon: Icon,
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-semibold rounded-xl transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none cursor-pointer';

  const sizeClasses = {
    sm: 'px-3 py-2 text-xs gap-1.5 min-h-[38px]',
    md: 'px-4 py-2.5 text-sm gap-2 min-h-[44px]',
    lg: 'px-5 py-3 text-base gap-2.5 min-h-[48px]',
  };

  const variantClasses = {
    primary:
      'bg-[#D96B27] hover:bg-[#C25818] dark:bg-[#FA7F35] dark:hover:bg-[#D96B27] text-[#FFFDF9] dark:text-[#0E1116]',
    secondary:
      'bg-[#FFFDF9] dark:bg-[#151A22] text-[#14191F] dark:text-[#F3F0EA] border border-[#DDD6C7] dark:border-[#242B36] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530]',
    danger:
      'bg-[#D9383A] hover:bg-[#B91C1C] text-white',
    ghost:
      'text-[#524C42] dark:text-[#A0998C] hover:bg-[#EDE8DD] dark:hover:bg-[#1E2530] hover:text-[#14191F] dark:hover:text-[#F3F0EA]',
  };

  return (
    <motion.button
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`${baseClasses} ${sizeClasses[size] || sizeClasses.md} ${variantClasses[variant] || variantClasses.primary} ${className}`}
    >
      {isLoading ? (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
    </motion.button>
  );
};

export default Button;

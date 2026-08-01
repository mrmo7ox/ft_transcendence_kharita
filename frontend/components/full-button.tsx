import Link from 'next/link';
import { ReactNode } from 'react';

interface FullButtonProps {
  children?: ReactNode;
  text?: string;
  backgroundColor?: string;
  href?: string;
  className?: string;
  classNameText?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  buttonDir?: 'rtl' | 'ltr' | undefined;
}

export default function FullButton({ children, text, backgroundColor, href, className = '', classNameText = '', onClick, type = 'button', disabled = false, buttonDir }: FullButtonProps) {
  const content = children ?? text;

  const baseStyles = `
    border-2 border-(--color-text) 
    px-3 sm:px-6 py-2 text-sm font-semibold 
    shadow-[4px_4px_0_0_var(--color-text)]  
    ${className}
  `;

  const interactiveStyles = disabled
  ? 'translate-x-1 translate-y-1 shadow-none'
  : `
      transition-all duration-100
      hover:translate-x-0.5
      hover:translate-y-0.5
      hover:shadow-[2px_2px_0_0_var(--color-text)]
      active:translate-x-1
      active:translate-y-1
      active:shadow-none
    `;

  const flexDirection = buttonDir === 'rtl' ? 'flex-row-reverse' : '';

  if (href) {
    return (
      <Link
        href={href}
        onClick={onClick}
        style={{ backgroundColor }}
        className={`inline-block text-center ${baseStyles} ${interactiveStyles} disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      style={{ backgroundColor }}
      className={`cursor-pointer inline-flex items-center gap-2 ${flexDirection} ${interactiveStyles} ${baseStyles} disabled:opacity-50 disabled:cursor-not-allowed`}
      disabled={disabled}
    >
      {children}
      {text && <span className={classNameText}>{text}</span>}
    </button>
  );
}
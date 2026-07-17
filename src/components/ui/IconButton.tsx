import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  children: ReactNode
  variant?: 'default' | 'ghost'
}

export function IconButton({
  label,
  children,
  variant = 'default',
  className = '',
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <button
      className={`ui-icon-button ui-icon-button--${variant} ${className}`.trim()}
      type={type}
      aria-label={label}
      title={label}
      {...props}
    >
      {children}
    </button>
  )
}

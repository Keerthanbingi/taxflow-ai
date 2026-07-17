import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode
  title?: string
  description?: string
  action?: ReactNode
  subtle?: boolean
}

export function Card({
  children,
  title,
  description,
  action,
  subtle = false,
  className = '',
  ...props
}: CardProps) {
  return (
    <article
      className={`ui-card ${subtle ? 'ui-card--subtle' : ''} ${className}`.trim()}
      {...props}
    >
      {(title || description || action) && (
        <header className="ui-card__header">
          <div>
            {title && <h3 className="ui-card__title">{title}</h3>}
            {description && <p className="ui-card__description">{description}</p>}
          </div>
          {action && <div className="ui-card__action">{action}</div>}
        </header>
      )}
      <div className="ui-card__body">{children}</div>
    </article>
  )
}

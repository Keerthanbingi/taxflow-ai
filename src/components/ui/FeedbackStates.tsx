import { useId, type ReactNode } from 'react'
import { AlertTriangle, FileSearch, LoaderCircle } from 'lucide-react'
import { Button } from './Button'

interface EmptyStateProps {
  title: string
  description: string
  action?: ReactNode
  headingLevel?: 1 | 2 | 3
}

export function EmptyState({ title, description, action, headingLevel = 2 }: EmptyStateProps) {
  const titleId = useId()
  const Heading = `h${headingLevel}` as const

  return (
    <section className="ui-feedback" aria-labelledby={titleId}>
      <span className="ui-feedback__icon" aria-hidden="true">
        <FileSearch size={22} />
      </span>
      <Heading id={titleId}>{title}</Heading>
      <p>{description}</p>
      {action}
    </section>
  )
}

interface LoadingStateProps {
  label?: string
}

export function LoadingState({ label = 'Loading content' }: LoadingStateProps) {
  return (
    <div className="ui-loading-state" role="status" aria-live="polite">
      <LoaderCircle className="ui-spin" size={22} aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

interface ErrorStateProps {
  title?: string
  description: string
  onRetry?: () => void
  headingLevel?: 1 | 2 | 3
}

export function ErrorState({
  title = 'Something went wrong',
  description,
  onRetry,
  headingLevel = 2,
}: ErrorStateProps) {
  const Heading = `h${headingLevel}` as const

  return (
    <section className="ui-error-state" role="alert">
      <AlertTriangle size={22} aria-hidden="true" />
      <div>
        <Heading>{title}</Heading>
        <p>{description}</p>
        {onRetry && (
          <Button variant="secondary" size="small" onClick={onRetry}>
            Try again
          </Button>
        )}
      </div>
    </section>
  )
}

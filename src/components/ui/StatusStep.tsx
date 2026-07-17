import { Check, Circle, CircleAlert, LoaderCircle } from 'lucide-react'

export type StatusStepState = 'complete' | 'current' | 'upcoming' | 'blocked'

interface StatusStepProps {
  label: string
  description: string
  state: StatusStepState
  owner?: string
  nextAction?: string
}

const icons = {
  complete: Check,
  current: LoaderCircle,
  upcoming: Circle,
  blocked: CircleAlert,
} satisfies Record<StatusStepState, typeof Circle>

export function StatusStep({
  label,
  description,
  state,
  owner,
  nextAction,
}: StatusStepProps) {
  const Icon = icons[state]

  return (
    <li className={`ui-status-step ui-status-step--${state}`}>
      <span className="ui-status-step__marker" aria-hidden="true">
        <Icon size={16} />
      </span>
      <div className="ui-status-step__content">
        <div className="ui-status-step__heading">
          <h4>{label}</h4>
          <span>{state}</span>
        </div>
        <p>{description}</p>
        {(owner || nextAction) && (
          <dl className="ui-status-step__details">
            {owner && (
              <div>
                <dt>Owner</dt>
                <dd>{owner}</dd>
              </div>
            )}
            {nextAction && (
              <div>
                <dt>Next action</dt>
                <dd>{nextAction}</dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </li>
  )
}

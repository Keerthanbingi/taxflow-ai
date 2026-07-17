import { AlertTriangle, ArrowRight, Check, Circle, Clock3, UserRound } from 'lucide-react'
import type { ReturnTimelineStage } from '../../types'
import { users } from '../../data'
import { getReturnNextAction } from './statusModel'
import './status.css'

const userNames = Object.fromEntries(Object.values(users).map((user) => [user.id, user.name]))
const icons = { complete: Check, current: Clock3, upcoming: Circle, blocked: AlertTriangle }

interface ReturnStatusTimelineProps {
  stages: ReturnTimelineStage[]
  audience: 'staff' | 'client'
  compact?: boolean
}

export function ReturnStatusTimeline({ stages, audience, compact = false }: ReturnStatusTimelineProps) {
  const nextAction = getReturnNextAction(stages)
  const visibleStages = compact
    ? stages.filter((stage) => stage.state === 'blocked' || stage.state === 'current' || stage.id === 'reviewerApproval')
    : stages

  return (
    <section className={compact ? 'return-progress return-progress--compact' : 'return-progress'} aria-labelledby={`return-progress-${audience}`} aria-description={nextAction ? `Next action: ${nextAction.next}` : undefined}>
      <header className="return-progress__header">
        <div><p className="eyebrow">Return progress</p><h2 id={`return-progress-${audience}`}>{audience === 'client' ? 'Where your return stands' : 'Return status and ownership'}</h2></div>
        <span>{stages.filter((stage) => stage.state === 'complete').length} of {stages.length} stages complete</span>
      </header>
      <ol className="return-progress__timeline">
        {visibleStages.map((stage) => {
          const Icon = icons[stage.state]
          const copy = audience === 'client' ? stage.clientCopy : stage
          const clientLabel = stage.id === 'preparerReview' ? 'CPA review' : stage.id === 'reviewerApproval' ? 'Final quality check' : stage.label
          return (
            <li key={stage.id} className={`return-progress-step return-progress-step--${stage.state}`}>
              <span className="return-progress-step__marker" aria-hidden="true"><Icon size={16} /></span>
              <div className="return-progress-step__body">
                <div className="return-progress-step__heading"><h3>{audience === 'client' ? clientLabel : stage.label}</h3><span>{stage.state === 'blocked' ? 'Blocked' : stage.state}</span></div>
                <dl>
                  <div><dt>What happened</dt><dd>{copy.happened}</dd></div>
                  <div><dt>What’s happening</dt><dd>{copy.happening}</dd></div>
                  <div><dt>What happens next</dt><dd>{copy.next}</dd></div>
                </dl>
                {stage.nextActionOwnerId && (audience === 'staff' || stage.nextActionOwnerId === users.jordan.id) && <p className="return-progress-step__owner"><UserRound size={15} aria-hidden="true" /><strong>{audience === 'client' ? 'Who acts next:' : 'Next action owner:'}</strong> {audience === 'client' ? 'You' : userNames[stage.nextActionOwnerId]}</p>}
                {stage.blocked && <div className="return-progress-step__blocker"><AlertTriangle size={16} aria-hidden="true" /><div><strong>{copy.blocker}</strong><p><ArrowRight size={14} aria-hidden="true" /> {copy.resolution}</p></div></div>}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

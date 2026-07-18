import { Check, CheckCircle2, ChevronRight, Circle, Clock3, FileText, HelpCircle, LockKeyhole, MessageSquareText, RotateCcw, ShieldCheck } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { jordanDocumentRequests, jordanMessages } from '../../data'
import { Badge, Button, Card, EmptyState } from '../../components/ui'
import { ReturnStatusTimeline } from '../status/ReturnStatusTimeline'
import { useClientExperience } from './client-context'
import { useWorkflow } from '../workflow/workflow-context'
import './client.css'

const clientDate = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })

export function ClientHome() {
  const [params] = useSearchParams()
  const experience = useClientExperience()
  const workflow = useWorkflow()
  const previewNoAction = params.get('state') === 'no-action'
  const noAction = previewNoAction || experience.onboardingComplete
  const primaryKind = experience.interestClarification === 'outstanding' ? 'clarification' : experience.charityReceipt === 'outstanding' ? 'document' : null
  const primaryRequest = jordanDocumentRequests.find((request) => request.id === (primaryKind === 'clarification' ? 'request-interest-clarification' : 'request-charity-receipt'))
  const clientMessages = jordanMessages.filter((message) => message.visibility === 'clientVisible')
  const checklist = [
    { label: 'Create your secure workspace', complete: true },
    { label: 'Share your initial tax documents', complete: true },
    { label: 'Answer your open questions', complete: experience.onboardingComplete },
  ]
  const completedStageCount = workflow.returnTimeline.filter((stage) => stage.state === 'complete').length

  return (
    <div className="client-page client-home-page">
      <header className="client-welcome"><div><p className="eyebrow">Jordan Lee · 2025 return</p><h1>{noAction ? 'You’re all caught up, Jordan' : 'Welcome, Jordan — one quick answer keeps things moving'}</h1><p>{noAction ? 'Maya has what she needs and will contact you if anything else comes up.' : 'This fictional workspace uses simulated information. Start with the highlighted request below.'}</p></div><div className="client-progress-pill" aria-label="Return progress"><strong>{completedStageCount} of 9</strong><span>return steps complete</span></div></header>

      {noAction ? (
        <Card className="client-no-action"><EmptyState title="No action required right now" description="Maya is reviewing your response. You can check progress or read your secure messages while you wait." action={previewNoAction ? <Link to="/client/home"><Button variant="secondary">Return to active demo</Button></Link> : undefined} /></Card>
      ) : (
        <section className="client-primary-action" aria-labelledby="primary-action-title"><div className="client-primary-action__icon"><Clock3 size={24} aria-hidden="true" /></div><div><div className="client-primary-action__meta"><Badge tone="warning" dot>Due {primaryRequest ? clientDate.format(new Date(`${primaryRequest.dueDate}T00:00:00Z`)) : 'soon'}</Badge><span>About 2 minutes</span></div><p className="eyebrow">Your next step</p><h2 id="primary-action-title">{primaryKind === 'clarification' ? 'Confirm which bank statement is current' : 'Share your charitable contribution receipt'}</h2><p>{primaryKind === 'clarification' ? 'We found two possible interest amounts. Tell us whether First Community Bank sent a corrected statement so Maya can use the right amount.' : 'Maya needs the receipt that supports the charitable contribution listed in your questionnaire.'}</p><dl><div><dt>Why it’s needed</dt><dd>{primaryKind === 'clarification' ? 'It prevents the wrong bank amount from being used.' : 'It supports the contribution before review.'}</dd></div><div><dt>Who reviews it</dt><dd>Maya Chen, your CPA</dd></div></dl></div><Link className="client-primary-button" to={`/client/requests/${primaryRequest?.id}?from=home&field=${primaryKind === 'clarification' ? 'field-interest' : 'field-charity'}`}>{primaryKind === 'clarification' ? 'Respond now' : 'Start request'} <ChevronRight size={18} aria-hidden="true" /></Link></section>
      )}

      <div className="client-home-grid">
        <details className="client-onboarding" open={!experience.onboardingComplete}><summary><span><ShieldCheck size={18} aria-hidden="true" /><strong>Getting started</strong></span><span>{checklist.filter((item) => item.complete).length} of {checklist.length} complete</span></summary><ol>{checklist.map((item) => <li key={item.label} className={item.complete ? 'is-complete' : ''}>{item.complete ? <Check size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}<span>{item.label}</span></li>)}</ol><p>Completed steps stay available here but collapse after onboarding.</p></details>

        <Card title="Secure messages" action={<Badge tone="info">{clientMessages.length} visible to you</Badge>}><div className="client-message-summary"><MessageSquareText size={22} aria-hidden="true" /><div><strong>Latest from Maya</strong><p>“Can you confirm whether First Community Bank sent a corrected statement?”</p><Link className="inline-action" to="/returns/return-jordan-2025/issues/issue-interest-conflict?field=field-interest">Read conversation <ChevronRight size={15} aria-hidden="true" /></Link></div></div></Card>
      </div>

      <section className="client-action-lists" aria-label="Your requests and questions">
        <Card title="Document requests" action={<Badge tone={experience.charityReceipt === 'complete' ? 'success' : 'warning'} dot>{experience.charityReceipt === 'complete' ? 'Complete' : '1 outstanding'}</Badge>}><ClientActionRow complete={experience.charityReceipt === 'complete'} icon={<FileText />} title="Charitable contribution receipt" description="A receipt or acknowledgment showing the $750 contribution." to="/client/requests/request-charity-receipt?from=home&field=field-charity" /></Card>
        <Card title="Clarification questions" action={<Badge tone={experience.interestClarification === 'complete' ? 'success' : 'warning'} dot>{experience.interestClarification === 'complete' ? 'Complete' : '1 outstanding'}</Badge>}><ClientActionRow complete={experience.interestClarification === 'complete'} icon={<HelpCircle />} title="Which bank statement is current?" description="Confirm whether page 2 replaced the original statement." to="/client/requests/request-interest-clarification?from=home&field=field-interest" /></Card>
      </section>

      <div className="client-lower-grid">
        <Card title="Recently completed"><ul className="client-completed-list">{experience.completedActions.slice(0, 3).map((action) => <li key={action.id}><CheckCircle2 size={17} aria-hidden="true" /><span><strong>{action.label}</strong><small>{action.completedAt}</small></span></li>)}</ul></Card>
        <details className="client-help"><summary><HelpCircle size={18} aria-hidden="true" /><strong>Need help understanding a request?</strong></summary><p>Requests explain what is needed, why it matters, and what happens next. You can return without submitting, and no real files leave your device in this prototype.</p><p><LockKeyhole size={14} aria-hidden="true" /> Only client-safe information is shown in this workspace.</p></details>
      </div>

      <ReturnStatusTimeline stages={workflow.returnTimeline} audience="client" />
      {experience.onboardingComplete && <Button variant="ghost" size="small" leadingIcon={<RotateCcw size={15} aria-hidden="true" />} onClick={experience.resetDemo}>Reset client demo</Button>}
    </div>
  )
}

function ClientActionRow({ complete, icon, title, description, to }: { complete: boolean; icon: React.ReactNode; title: string; description: string; to: string }) {
  return <div className={complete ? 'client-action-row client-action-row--complete' : 'client-action-row'}><span aria-hidden="true">{complete ? <Check /> : icon}</span><div><strong>{title}</strong><p>{complete ? 'Received — no further action needed.' : description}</p></div><Link className="inline-action" to={to}>{complete ? 'View' : 'Open'} <ChevronRight size={15} aria-hidden="true" /></Link></div>
}

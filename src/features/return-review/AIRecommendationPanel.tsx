import { useMemo, useState, type FormEvent } from 'react'
import {
  Bot,
  Check,
  CircleHelp,
  ExternalLink,
  History,
  PencilLine,
  RotateCcw,
  ShieldQuestion,
  Sparkles,
  TriangleAlert,
  X,
} from 'lucide-react'
import type { AIInsight, ReturnField } from '../../types'
import { Badge, Button, ErrorState, Modal } from '../../components/ui'
import {
  runSimulatedAIAction,
  type AIChangeRequest,
  type SessionAuditRecord,
} from './aiSimulation'

interface AIRecommendationPanelProps {
  field: ReturnField
  insight: AIInsight
  status: AIInsight['status']
  auditRecords: SessionAuditRecord[]
  canUndo: boolean
  onCommit: (request: AIChangeRequest) => void
  onUndo: () => void
  onReopen: (insightId: string) => void
  onOpenEvidence: (page: number) => void
}

type DialogKind = 'accept' | 'correct' | 'dismiss' | null

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

function dollars(value: ReturnField['value']) {
  return typeof value === 'number' ? value / 100 : 0
}

export function AIRecommendationPanel({ field, insight, status, auditRecords, canUndo, onCommit, onUndo, onReopen, onOpenEvidence }: AIRecommendationPanelProps) {
  const [dialog, setDialog] = useState<DialogKind>(null)
  const [replacement, setReplacement] = useState('1284')
  const [correctionReason, setCorrectionReason] = useState('')
  const [dismissReason, setDismissReason] = useState('')
  const [materialConfirmed, setMaterialConfirmed] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const currentDollars = dollars(field.value)
  const replacementDollars = Number(replacement)
  const difference = Number.isFinite(replacementDollars) ? replacementDollars - currentDollars : 0
  const isMaterial = Math.abs(difference) >= 25
  const correctionValid = Number.isFinite(replacementDollars)
    && replacementDollars >= 0
    && replacementDollars !== currentDollars
    && correctionReason.trim().length >= 3
    && (!isMaterial || materialConfirmed)
  const visibleAudits = useMemo(() => auditRecords.filter((record) => record.insightId === insight.id), [auditRecords, insight.id])

  async function complete(request: AIChangeRequest, successMessage: string) {
    setProcessing(true)
    setError(null)
    try {
      await runSimulatedAIAction(request)
      onCommit(request)
      setDialog(null)
      setSuccess(successMessage)
      setCorrectionReason('')
      setDismissReason('')
      setMaterialConfirmed(false)
    } catch {
      setError('The simulated recommendation workflow could not be completed.')
    } finally {
      setProcessing(false)
    }
  }

  async function simulateError(shouldFail = true) {
    setProcessing(true)
    setError(null)
    try {
      await runSimulatedAIAction(undefined, shouldFail)
      setSuccess('The simulated workflow recovered successfully. No tax value changed.')
    } catch {
      setError('Simulated processing failed. No field or audit record was changed.')
    } finally {
      setProcessing(false)
    }
  }

  function confirmCorrection() {
    if (!correctionValid) return
    void complete({ action: 'correct', insightId: insight.id, fieldId: field.id, replacementValue: Math.round(replacementDollars * 100), reason: correctionReason.trim() }, `Updated ${field.label} to ${currency.format(replacementDollars)}. Reviewer approval is now required.`)
  }

  function submitCorrection(event: FormEvent) {
    event.preventDefault()
    confirmCorrection()
  }

  const isDismissed = status === 'rejected'

  return (
    <section className="ai-recommendation" aria-labelledby="ai-recommendation-title">
      <header className="ai-recommendation__header"><div className="ai-recommendation__identity"><span aria-hidden="true"><Bot size={21} /></span><div><p className="eyebrow">Simulated AI recommendation</p><h2 id="ai-recommendation-title">{insight.title}</h2><p>No external model or service is running.</p></div></div><div><Badge tone={insight.confidenceLevel === 'low' ? 'warning' : 'ai'} dot>{insight.confidenceLevel} confidence · {Math.round(insight.confidence * 100)}%</Badge><Badge tone={status === 'pending' ? 'info' : status === 'rejected' ? 'neutral' : 'success'} dot>{status}</Badge></div></header>

      {error && <ErrorState title="Recommendation action failed" description={error} onRetry={() => void simulateError(false)} />}
      {success && <div className="ai-success" role="status"><Check size={18} aria-hidden="true" /><div><strong>Workflow updated</strong><p>{success}</p></div>{canUndo && <Button variant="ghost" size="small" leadingIcon={<RotateCcw size={15} aria-hidden="true" />} onClick={() => { onUndo(); setSuccess('The last AI workflow change was undone for this session.') }}>Undo</Button>}</div>}

      <div className="ai-recommendation__grid">
        <section><span>What AI detected</span><h3>Two different interest-income candidates</h3><p>{insight.summary}</p></section>
        <section><span>What it recommends</span><h3>Review both pages before choosing a value</h3><p>Compare $1,248 on Box 1 with the $1,284 summary candidate. Use the source evidence before accepting or correcting.</p></section>
        <section><span>Why this recommendation</span><h3>Document values conflict</h3><p>{insight.rationale}</p></section>
        <section><span>Recommended next action</span><h3>Human review is required</h3><p>Inspect both highlighted regions, then accept the current value, correct it, or dismiss this recommendation.</p></section>
      </div>

      <div className="ai-disclosures">
        <details><summary><CircleHelp size={16} aria-hidden="true" /> Why am I seeing this?</summary><p>TaxFlow’s simulated extraction fixture contains two candidate regions linked to the same return field. The difference is large enough to require review.</p></details>
        <details><summary><ShieldQuestion size={16} aria-hidden="true" /> What could be wrong?</summary><p>{insight.uncertainty} Either candidate could be incorrect, and the second page may not be a corrected statement.</p></details>
      </div>

      <section className="ai-evidence" aria-labelledby="ai-evidence-title"><div><h3 id="ai-evidence-title">Supporting evidence</h3><p>References open the synchronized source panel for this field.</p></div><button type="button" onClick={() => onOpenEvidence(1)}><ExternalLink size={16} aria-hidden="true" /><span>1099-INT · Page 1 · Box 1</span><strong>$1,248</strong></button><button type="button" onClick={() => onOpenEvidence(2)}><ExternalLink size={16} aria-hidden="true" /><span>1099-INT · Page 2 · Summary</span><strong>$1,284</strong></button></section>

      <div className="ai-value-impact"><Sparkles size={18} aria-hidden="true" /><div><strong>Value impact</strong><p>Accepting keeps taxable interest at {currency.format(currentDollars)}. Correcting changes a tax value and may change the simulated AGI.</p></div></div>

      <div className="ai-actions"><Button leadingIcon={<Check size={16} aria-hidden="true" />} disabled={processing || isDismissed} onClick={() => setDialog('accept')}>Accept current value</Button><Button variant="secondary" leadingIcon={<PencilLine size={16} aria-hidden="true" />} disabled={processing || isDismissed} onClick={() => setDialog('correct')}>Correct value</Button><Button variant="ghost" leadingIcon={<X size={16} aria-hidden="true" />} disabled={processing || isDismissed} onClick={() => setDialog('dismiss')}>Dismiss</Button><Button variant="ghost" size="small" loading={processing} disabled={processing} onClick={() => void simulateError(true)}>Simulate error</Button></div>

      <section className="ai-history" aria-labelledby="ai-history-title"><header><History size={17} aria-hidden="true" /><div><h3 id="ai-history-title">Session audit history</h3><p>New records remain until this browser session is refreshed.</p></div></header>{visibleAudits.length ? <ol>{visibleAudits.map((record) => <li key={record.id}><div><strong>{record.action}</strong><span>{record.occurredAt} · {record.actorName}</span><p>{record.detail}</p>{record.reason && <small>Reason: {record.reason}</small>}</div>{record.canReopen && status === 'rejected' && <Button variant="secondary" size="small" onClick={() => { onReopen(record.insightId); setSuccess('The dismissed recommendation was reopened for review.') }}>Reopen recommendation</Button>}</li>)}</ol> : <p className="ai-history__empty">No session actions yet. Existing fixture history remains unchanged.</p>}</section>

      <Modal open={dialog === 'accept'} title="Accept the current AI-supported value?" description="This confirms the current $1,248 value and marks the field verified." onClose={() => !processing && setDialog(null)} footer={<><Button variant="ghost" disabled={processing} onClick={() => setDialog(null)}>Cancel</Button><Button loading={processing} onClick={() => void complete({ action: 'accept', insightId: insight.id, fieldId: field.id }, 'Accepted the current value and marked the field verified.')}>Confirm acceptance</Button></>}><div className="ai-confirmation"><TriangleAlert size={18} aria-hidden="true" /><p>Confidence is low, not certain. Confirm only after reviewing both source regions.</p></div></Modal>

      <Modal open={dialog === 'correct'} title="Correct the AI-supported value" description="A reason and preview are required before changing a tax value." onClose={() => !processing && setDialog(null)} footer={<><Button variant="ghost" disabled={processing} onClick={() => setDialog(null)}>Cancel</Button><Button loading={processing} disabled={!correctionValid} onClick={confirmCorrection}>Confirm correction</Button></>}><form className="ai-correction-form" onSubmit={submitCorrection}><label><span>Current value</span><input value={currency.format(currentDollars)} disabled /></label><label><span>Replacement value</span><div className="currency-input"><span>$</span><input type="number" min="0" step="1" value={replacement} onChange={(event) => { setReplacement(event.target.value); setMaterialConfirmed(false) }} required /></div></label><label><span>Correction reason</span><textarea value={correctionReason} onChange={(event) => setCorrectionReason(event.target.value)} placeholder="Why is the replacement better supported?" minLength={3} required /></label><div className="ai-effect-preview"><strong>Preview effect</strong><p>Taxable interest: {currency.format(currentDollars)} → {Number.isFinite(replacementDollars) ? currency.format(replacementDollars) : 'Invalid value'}</p><p>Difference: {currency.format(difference)}. Simulated AGI would move from $87,668 to {currency.format(87_668 + difference)}.</p></div>{isMaterial && <label className="material-confirmation"><input type="checkbox" checked={materialConfirmed} onChange={(event) => setMaterialConfirmed(event.target.checked)} /><span>I confirm this material tax-value change after reviewing the source evidence.</span></label>}</form></Modal>

      <Modal open={dialog === 'dismiss'} title="Dismiss this recommendation?" description="The field value will not change. You can reopen the recommendation from history." onClose={() => !processing && setDialog(null)} footer={<><Button variant="ghost" disabled={processing} onClick={() => setDialog(null)}>Cancel</Button><Button loading={processing} onClick={() => void complete({ action: 'dismiss', insightId: insight.id, fieldId: field.id, reason: dismissReason.trim() || undefined }, 'Dismissed the recommendation without changing the tax value.')}>Confirm dismissal</Button></>}><label className="ai-dismiss-reason"><span>Optional reason</span><textarea value={dismissReason} onChange={(event) => setDismissReason(event.target.value)} placeholder="Why is this recommendation not useful?" /></label></Modal>
    </section>
  )
}

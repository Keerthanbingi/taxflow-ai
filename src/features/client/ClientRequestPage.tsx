import { useState, type FormEvent } from 'react'
import { ArrowLeft, Check, FileCheck2, FilePlus2, HelpCircle, LockKeyhole, Paperclip, Trash2, UploadCloud } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { jordanDocumentRequests } from '../../data'
import { Badge, Button, Card, EmptyState, ErrorState } from '../../components/ui'
import { useClientExperience } from './client-context'
import { runMockClientAction } from './mockClient'
import './client.css'

type SelectedFile = { name: string; size: string; type: string }
const requestDate = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })

export function ClientRequestPage() {
  const { requestId } = useParams()
  const request = jordanDocumentRequests.find((item) => item.id === requestId)
  const experience = useClientExperience()
  const isClarification = requestId === 'request-interest-clarification'
  const requestKind = isClarification ? 'interestClarification' : 'charityReceipt'
  const alreadyComplete = experience[requestKind] === 'complete'
  const [answer, setAnswer] = useState('')
  const [file, setFile] = useState<SelectedFile | null>(null)
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(alreadyComplete)
  const [simulateFailure, setSimulateFailure] = useState(false)

  if (!request) return <EmptyState headingLevel={1} title="Request not found" description="This request is not part of Jordan Lee’s client workspace." action={<Link to="/client/home"><Button>Back to home</Button></Link>} />

  const valid = isClarification ? answer.trim().length >= 3 : Boolean(file)

  async function submit(event?: FormEvent, forceSuccess = false) {
    event?.preventDefault()
    if (!valid || processing) return
    setProcessing(true); setProgress(0); setError(null)
    try {
      await runMockClientAction(undefined, { fail: simulateFailure && !forceSuccess, onProgress: setProgress })
      experience.completeRequest(requestKind, isClarification ? 'Answered the bank-statement question' : 'Shared the charitable contribution receipt')
      setSuccess(true); setSimulateFailure(false)
    } catch {
      setError('Your simulated response could not be submitted. Nothing was saved.')
    } finally { setProcessing(false) }
  }

  function selectSimulatedFile() {
    setFile(isClarification ? { name: 'First-Community-corrected-1099.pdf', size: '184 KB', type: 'PDF document' } : { name: 'Community-Food-Bank-receipt.pdf', size: '126 KB', type: 'PDF document' })
  }

  if (success) {
    return <div className="client-page client-request-page"><Link className="inline-action" to="/client/home"><ArrowLeft size={16} aria-hidden="true" /> Back to your return</Link><Card className="client-request-success"><div className="client-success-icon"><Check size={26} aria-hidden="true" /></div><Badge tone="success" dot>Received</Badge><h1>{isClarification ? 'Thanks — your answer is with Maya' : 'Your receipt was added to the simulated request'}</h1><p>{isClarification ? 'Maya will review which bank statement is current and continue your return. We’ll contact you if anything else is needed.' : 'Maya will review the receipt before your return moves to the next step.'}</p><div><strong>What happens next</strong><span>Maya Chen reviews your response. You do not need to do anything else for this request.</span></div><Link className="client-primary-button" to="/client/home">View updated return progress</Link></Card></div>
  }

  return (
    <div className="client-page client-request-page">
      <Link className="inline-action" to="/client/home"><ArrowLeft size={16} aria-hidden="true" /> Back to your return</Link>
      <header><p className="eyebrow">Secure client request</p><h1>{request.title}</h1><p>{request.description}</p><div><Badge tone="warning" dot>Due {requestDate.format(new Date(`${request.dueDate}T00:00:00Z`))}</Badge><span>Maya Chen will review your response</span></div></header>

      {error && <ErrorState title="We couldn’t submit your response" description={error} onRetry={() => void submit(undefined, true)} />}

      <div className="client-request-layout">
        <form className="client-request-form" onSubmit={(event) => void submit(event)}>
          {isClarification ? (
            <Card title="Answer Maya’s question"><div className="client-topic"><HelpCircle size={18} aria-hidden="true" /><div><strong>Connected return topic</strong><p>Taxable interest from your First Community Bank statement</p></div></div><label className="client-answer-label" htmlFor="client-answer">Did the bank issue page 2 as a corrected statement?<textarea id="client-answer" value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="For example: Yes, page 2 replaced the original statement." required minLength={3} /></label><SimulatedFile file={file} optional onSelect={selectSimulatedFile} onRemove={() => setFile(null)} /></Card>
          ) : (
            <Card title="Add your document"><p className="client-card-intro">Please share a receipt or acknowledgment supporting the $750 charitable contribution in your questionnaire.</p><div className="acceptable-examples"><strong>Acceptable examples</strong><ul><li>Receipt from the charitable organization</li><li>Donation acknowledgment letter</li><li>Email receipt showing organization, date, and amount</li></ul></div><SimulatedFile file={file} onSelect={selectSimulatedFile} onRemove={() => setFile(null)} /></Card>
          )}

          {processing && <div className="client-upload-progress" role="status"><div><span>{isClarification ? 'Submitting your answer…' : 'Adding your simulated file…'}</span><strong>{progress}%</strong></div><progress max="100" value={progress}>{progress}%</progress><small>Please keep this page open. No real file is being transferred.</small></div>}
          <label className="client-simulate-error"><input type="checkbox" checked={simulateFailure} onChange={(event) => setSimulateFailure(event.target.checked)} disabled={processing} /> Simulate the next submission failing</label>
          <div className="client-request-submit"><p id="client-submit-help"><LockKeyhole size={14} aria-hidden="true" /> {!valid ? (isClarification ? 'Enter a short answer before submitting.' : 'Choose a simulated file before submitting.') : 'This prototype does not read, upload, or store a real file.'}</p><Button type="submit" loading={processing} disabled={!valid || processing} aria-describedby="client-submit-help" leadingIcon={<UploadCloud size={17} aria-hidden="true" />}>{isClarification ? 'Submit answer' : 'Submit document'}</Button></div>
        </form>

        <aside className="client-request-help"><Card title="Why we’re asking"><p>{isClarification ? 'Two pages show different interest amounts. Your answer helps Maya choose the statement you actually received as current.' : 'Tax professionals normally keep support for charitable contributions before completing a return.'}</p></Card><details><summary><HelpCircle size={17} aria-hidden="true" /><strong>What if I don’t have this?</strong></summary><p>{isClarification ? 'Answer with what you know. Maya can follow up if the statement is still unclear.' : 'Return home and send Maya a secure message. Do not upload unrelated personal documents.'}</p></details></aside>
      </div>
    </div>
  )
}

function SimulatedFile({ file, optional = false, onSelect, onRemove }: { file: SelectedFile | null; optional?: boolean; onSelect: () => void; onRemove: () => void }) {
  return <section className="client-file-picker" aria-labelledby="file-picker-title"><div><strong id="file-picker-title">{optional ? 'Optional supporting statement' : 'Requested document'}</strong><span>{optional ? 'Add a fictional corrected statement if useful.' : 'PDF, JPG, or PNG · simulated only'}</span></div>{file ? <div className="selected-client-file"><FileCheck2 size={22} aria-hidden="true" /><span><strong>{file.name}</strong><small>{file.type} · {file.size}</small></span><Button type="button" variant="ghost" size="small" leadingIcon={<Trash2 size={15} aria-hidden="true" />} onClick={onRemove}>Remove</Button></div> : <Button type="button" variant="secondary" leadingIcon={optional ? <Paperclip size={16} aria-hidden="true" /> : <FilePlus2 size={16} aria-hidden="true" />} onClick={onSelect}>Choose simulated file</Button>}</section>
}

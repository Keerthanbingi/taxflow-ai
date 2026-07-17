import { useState } from 'react'
import {
  Bell,
  Check,
  ChevronRight,
  MoreHorizontal,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react'
import {
  Avatar,
  Badge,
  Button,
  Card,
  Drawer,
  EmptyState,
  ErrorState,
  FieldStateBadge,
  IconButton,
  LoadingState,
  Modal,
  SearchInput,
  SelectField,
  StatusStep,
  type FieldState,
} from '../components/ui'
import './App.css'

const fieldStates: FieldState[] = [
  'editable',
  'readOnly',
  'locked',
  'verified',
  'aiGenerated',
  'approvalRequired',
]

function App() {
  const [searchValue, setSearchValue] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <main>
      <header className="preview-hero">
        <div className="page-container preview-hero__inner">
          <div className="preview-brand" aria-hidden="true">
            <ShieldCheck size={25} />
          </div>
          <div>
            <p className="preview-eyebrow">Day 1 · UI foundation</p>
            <h1>TaxFlow design system</h1>
            <p className="preview-intro">
              Calm, accessible components for focused financial work. This
              preview uses simulated content only.
            </p>
          </div>
          <Badge tone="ai" dot>
            Prototype preview
          </Badge>
        </div>
      </header>

      <div className="page-container preview-page stack">
        <section className="preview-section" aria-labelledby="actions-heading">
          <div className="preview-section__heading">
            <div>
              <p className="preview-section__number">01</p>
              <h2 id="actions-heading">Actions and identity</h2>
            </div>
            <p>Clear hierarchy with complete hover, focus, disabled, and loading states.</p>
          </div>

          <Card>
            <div className="preview-stack">
              <div className="preview-row">
                <Button leadingIcon={<Plus size={17} aria-hidden="true" />}>
                  Create request
                </Button>
                <Button variant="secondary">Review source</Button>
                <Button variant="ghost">View history</Button>
                <Button variant="danger">Remove access</Button>
                <Button disabled>Unavailable</Button>
                <Button loading>Saving</Button>
              </div>
              <div className="preview-row preview-row--between">
                <div className="preview-row">
                  <IconButton label="View notifications">
                    <Bell size={18} aria-hidden="true" />
                  </IconButton>
                  <IconButton label="Filter preview" variant="ghost">
                    <SlidersHorizontal size={18} aria-hidden="true" />
                  </IconButton>
                  <IconButton label="More actions" disabled>
                    <MoreHorizontal size={18} aria-hidden="true" />
                  </IconButton>
                </div>
                <div className="preview-people" aria-label="Assigned team members">
                  <Avatar name="Maya Chen" />
                  <Avatar name="Theo Brooks" />
                  <Avatar name="Jordan Lee" />
                  <span>3 collaborators</span>
                </div>
              </div>
            </div>
          </Card>
        </section>

        <section className="preview-section" aria-labelledby="labels-heading">
          <div className="preview-section__heading">
            <div>
              <p className="preview-section__number">02</p>
              <h2 id="labels-heading">Status and field language</h2>
            </div>
            <p>Labels and icons reinforce meaning so status never relies on color alone.</p>
          </div>

          <div className="preview-grid preview-grid--two">
            <Card title="Semantic badges" description="Compact status for lists and summaries.">
              <div className="preview-row">
                <Badge dot>Not started</Badge>
                <Badge tone="brand" dot>In preparation</Badge>
                <Badge tone="success" dot>Verified</Badge>
                <Badge tone="warning" dot>Needs review</Badge>
                <Badge tone="danger" dot>Blocked</Badge>
                <Badge tone="info" dot>Client action</Badge>
                <Badge tone="ai" dot>AI suggestion</Badge>
              </div>
            </Card>

            <Card title="Field states" description="Consistent affordances across tax workflows.">
              <div className="preview-row">
                {fieldStates.map((state) => (
                  <FieldStateBadge key={state} state={state} />
                ))}
              </div>
            </Card>
          </div>
        </section>

        <section className="preview-section" aria-labelledby="controls-heading">
          <div className="preview-section__heading">
            <div>
              <p className="preview-section__number">03</p>
              <h2 id="controls-heading">Search and form controls</h2>
            </div>
            <p>Labels, supporting messages, and error states stay close to their controls.</p>
          </div>

          <Card>
            <form className="preview-form" onSubmit={(event) => event.preventDefault()}>
              <SearchInput
                label="Search returns"
                placeholder="Search clients or returns"
                hint="Search by client name or return identifier."
                value={searchValue}
                onValueChange={setSearchValue}
              />
              <SelectField
                label="Return stage"
                hint="Filters the current work queue."
                options={[
                  { label: 'All stages', value: 'all' },
                  { label: 'Waiting on client', value: 'waiting' },
                  { label: 'Ready for review', value: 'review' },
                ]}
              />
              <SelectField
                label="Assigned reviewer"
                error="Choose a reviewer before continuing."
                defaultValue=""
                options={[
                  { label: 'Select reviewer', value: '' },
                  { label: 'Theo Brooks', value: 'theo' },
                ]}
              />
            </form>
            {searchValue && (
              <p className="preview-search-value" role="status">
                Previewing search for <strong>{searchValue}</strong>
              </p>
            )}
          </Card>
        </section>

        <section className="preview-section" aria-labelledby="progress-heading">
          <div className="preview-section__heading">
            <div>
              <p className="preview-section__number">04</p>
              <h2 id="progress-heading">Return progress</h2>
            </div>
            <p>Each stage states what happened, who owns the work, and what happens next.</p>
          </div>

          <Card title="2025 individual return" description="Simulated workflow for Jordan Lee">
            <ol className="ui-status-list" aria-label="Return progress">
              <StatusStep
                label="Documents received"
                description="Four requested documents were uploaded and processed."
                state="complete"
              />
              <StatusStep
                label="Preparing return"
                description="One W-2 value needs confirmation before review can begin."
                state="current"
                owner="Maya Chen"
                nextAction="Review W-2 evidence"
              />
              <StatusStep
                label="Quality review"
                description="A reviewer will verify the prepared return."
                state="upcoming"
                owner="Theo Brooks"
              />
              <StatusStep
                label="Client approval"
                description="Jordan will review and approve the completed return."
                state="upcoming"
                owner="Jordan Lee"
              />
            </ol>
          </Card>
        </section>

        <section className="preview-section" aria-labelledby="feedback-heading">
          <div className="preview-section__heading">
            <div>
              <p className="preview-section__number">05</p>
              <h2 id="feedback-heading">System feedback</h2>
            </div>
            <p>Purpose-built empty, loading, and failure states provide a clear next action.</p>
          </div>

          <div className="preview-grid preview-grid--three">
            <Card subtle>
              <EmptyState
                title="No open requests"
                description="Client requests that need attention will appear here."
                action={<Button size="small">Create request</Button>}
              />
            </Card>
            <Card subtle>
              <LoadingState label="Loading return activity…" />
            </Card>
            <Card subtle>
              <ErrorState
                title="Activity unavailable"
                description="We could not load the simulated activity."
                onRetry={() => undefined}
              />
            </Card>
          </div>
        </section>

        <section className="preview-section" aria-labelledby="overlays-heading">
          <div className="preview-section__heading">
            <div>
              <p className="preview-section__number">06</p>
              <h2 id="overlays-heading">Focused overlays</h2>
            </div>
            <p>Modal decisions and contextual side panels keep users anchored in their work.</p>
          </div>

          <Card>
            <div className="preview-row">
              <Button onClick={() => setModalOpen(true)}>Open modal</Button>
              <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
                Open side panel
              </Button>
            </div>
          </Card>
        </section>
      </div>

      <Modal
        open={modalOpen}
        title="Confirm field approval"
        description="This simulated action marks the extracted value as reviewed."
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              leadingIcon={<Check size={17} aria-hidden="true" />}
              onClick={() => setModalOpen(false)}
            >
              Approve value
            </Button>
          </>
        }
      >
        <div className="preview-detail">
          <span>W-2 · Box 1</span>
          <strong>$84,250.00</strong>
          <FieldStateBadge state="approvalRequired" />
        </div>
      </Modal>

      <Drawer
        open={drawerOpen}
        title="Source context"
        description="Supporting detail without losing the current workflow."
        onClose={() => setDrawerOpen(false)}
        footer={
          <Button
            variant="secondary"
            leadingIcon={<ChevronRight size={17} aria-hidden="true" />}
            onClick={() => setDrawerOpen(false)}
          >
            View source document
          </Button>
        }
      >
        <div className="preview-drawer-content">
          <Badge tone="ai">Simulated AI evidence</Badge>
          <h3>Why this needs review</h3>
          <p>
            The wage amount was extracted with medium confidence because the
            source image has a fold near Box 1.
          </p>
          <dl>
            <div>
              <dt>Owner</dt>
              <dd>Maya Chen</dd>
            </div>
            <div>
              <dt>Next action</dt>
              <dd>Compare the source and approve or correct the value.</dd>
            </div>
          </dl>
        </div>
      </Drawer>
    </main>
  )
}

export default App

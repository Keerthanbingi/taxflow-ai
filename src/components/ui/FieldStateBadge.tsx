import { Bot, Check, Edit3, Eye, LockKeyhole, ShieldAlert } from 'lucide-react'

export type FieldState =
  | 'editable'
  | 'readOnly'
  | 'locked'
  | 'verified'
  | 'aiGenerated'
  | 'approvalRequired'

const stateConfig = {
  editable: { label: 'Editable', icon: Edit3 },
  readOnly: { label: 'Read only', icon: Eye },
  locked: { label: 'Locked', icon: LockKeyhole },
  verified: { label: 'Verified', icon: Check },
  aiGenerated: { label: 'AI generated', icon: Bot },
  approvalRequired: { label: 'Approval required', icon: ShieldAlert },
} satisfies Record<FieldState, { label: string; icon: typeof Edit3 }>

interface FieldStateBadgeProps {
  state: FieldState
}

export function FieldStateBadge({ state }: FieldStateBadgeProps) {
  const { label, icon: Icon } = stateConfig[state]

  return (
    <span className={`ui-field-state ui-field-state--${state}`}>
      <Icon size={13} aria-hidden="true" />
      {label}
    </span>
  )
}

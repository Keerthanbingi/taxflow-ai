import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { IconButton } from './IconButton'

interface OverlayProps {
  open: boolean
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  onClose: () => void
}

function useDialog(open: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => {
      previousFocusRef.current?.focus()
      onClose()
    }
    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [onClose])

  return dialogRef
}

function OverlayHeader({
  title,
  description,
  onClose,
  titleId,
  descriptionId,
}: Pick<OverlayProps, 'title' | 'description' | 'onClose'> & {
  titleId: string
  descriptionId?: string
}) {
  return (
    <header className="ui-overlay__header">
      <div>
        <h2 id={titleId}>{title}</h2>
        {description && <p id={descriptionId}>{description}</p>}
      </div>
      <IconButton label={`Close ${title}`} variant="ghost" onClick={onClose}>
        <X size={19} aria-hidden="true" />
      </IconButton>
    </header>
  )
}

export function Modal({
  open,
  title,
  description,
  children,
  footer,
  onClose,
}: OverlayProps) {
  const dialogRef = useDialog(open, onClose)
  const titleId = useId()
  const descriptionId = useId()

  return (
    <dialog
      className="ui-overlay ui-modal"
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onClose()
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="ui-overlay__panel">
        <OverlayHeader
          title={title}
          description={description}
          onClose={onClose}
          titleId={titleId}
          descriptionId={description ? descriptionId : undefined}
        />
        <div className="ui-overlay__body">{children}</div>
        {footer && <footer className="ui-overlay__footer">{footer}</footer>}
      </div>
    </dialog>
  )
}

export function Drawer({
  open,
  title,
  description,
  children,
  footer,
  onClose,
}: OverlayProps) {
  const dialogRef = useDialog(open, onClose)
  const titleId = useId()
  const descriptionId = useId()

  return (
    <dialog
      className="ui-overlay ui-drawer"
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onClose()
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="ui-overlay__panel">
        <OverlayHeader
          title={title}
          description={description}
          onClose={onClose}
          titleId={titleId}
          descriptionId={description ? descriptionId : undefined}
        />
        <div className="ui-overlay__body">{children}</div>
        {footer && <footer className="ui-overlay__footer">{footer}</footer>}
      </div>
    </dialog>
  )
}

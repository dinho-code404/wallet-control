import { AlertTriangle } from 'lucide-react'
import { GlassButton } from '../../components/ui/GlassButton'
import { GlassModal } from '../../components/ui/GlassModal'
import { t } from '../../lib/i18n'

interface ConfirmDialogProps {
  open: boolean
  title: string
  body: string
  confirmLabel?: string
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <GlassModal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <GlassButton variant="ghost" size="sm" onClick={onClose}>
            {t('common.cancel')}
          </GlassButton>
          <GlassButton
            variant="danger"
            size="sm"
            leftIcon={<AlertTriangle className="size-4" aria-hidden="true" />}
            onClick={() => {
              onConfirm()
              onClose()
            }}
          >
            {confirmLabel ?? t('common.delete')}
          </GlassButton>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-ink-muted">{body}</p>
    </GlassModal>
  )
}

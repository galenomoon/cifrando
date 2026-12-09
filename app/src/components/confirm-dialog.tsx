import { SheetDialog } from './sheet-dialog'

type ConfirmDialogProps = {
  title: string
  description: string
  confirmLabel: string
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({ title, description, confirmLabel, onConfirm, onClose }: ConfirmDialogProps) {
  return (
    <SheetDialog title={title} description={description} onClose={onClose}>
      <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
        <button type="button" onClick={onClose} className="h-12 rounded-xl bg-surface-hover px-4 text-[15px] font-medium text-text md:h-9 md:rounded-lg md:bg-transparent md:text-[13.5px] md:text-text-muted md:hover:bg-surface-hover">
          Cancelar
        </button>
        <button type="button" onClick={onConfirm} className="h-12 rounded-xl bg-danger px-4 text-[15px] font-semibold text-surface hover:opacity-90 md:h-9 md:rounded-lg md:text-[13.5px]">
          {confirmLabel}
        </button>
      </div>
    </SheetDialog>
  )
}

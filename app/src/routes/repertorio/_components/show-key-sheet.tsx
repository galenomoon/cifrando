import { SheetDialog } from '../../../components/sheet-dialog'
import { StepperControl } from '../../../components/stepper-control'
import { shiftSetlistItemTranspose, updateSetlistItem } from '../../../database/setlists-repository'
import type { SetlistDetailItem } from '../../../database/setlist-detail'

type ShowKeySheetProps = {
  item: SetlistDetailItem
  songTitle: string
  keyLabel: string
  onClose: () => void
}

export function ShowKeySheet({ item, songTitle, keyLabel, onClose }: ShowKeySheetProps) {
  return (
    <SheetDialog title="Tom neste show" description={`${songTitle}. Só neste repertório: a música continua no tom salvo nela.`} onClose={onClose}>
      <div className="flex items-center gap-3">
        <StepperControl
          label="Tom neste show"
          isLabelVisible={false}
          value={keyLabel}
          decreaseLabel="Baixar o tom neste show"
          increaseLabel="Subir o tom neste show"
          onDecrease={() => shiftSetlistItemTranspose(item.id, -1, item.songTransposeOffset)}
          onIncrease={() => shiftSetlistItemTranspose(item.id, 1, item.songTransposeOffset)}
          isAccent
          className="flex-1"
        />
        {item.transposeOverride !== null && (
          <button type="button" onClick={() => updateSetlistItem(item.id, { transposeOverride: null })} className="h-9 rounded-lg px-3 text-[13px] text-text-muted hover:bg-surface-hover hover:text-text">
            Voltar ao tom da música
          </button>
        )}
      </div>
    </SheetDialog>
  )
}

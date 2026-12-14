import { Sparkles } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { useSheetSuggestions } from '../../../hooks/use-sheet-suggestions'
import { toggleSheetSuggestions } from '../../../stores/sheet-suggestions-store'

export function SuggestionsToggle() {
  const isEnabled = useSheetSuggestions()
  return (
    <button
      type="button"
      aria-pressed={isEnabled}
      onClick={toggleSheetSuggestions}
      title={isEnabled ? 'Desligar as sugestões enquanto escreve' : 'Ligar as sugestões enquanto escreve (Tab aceita)'}
      className={`flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] hover:bg-surface-hover ${isEnabled ? 'text-accent' : 'text-text-muted hover:text-text'}`}
    >
      <Sparkles size={15} strokeWidth={ICON_STROKE_WIDTH} />
      Sugestões
    </button>
  )
}

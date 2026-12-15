import { Share, SquarePlus } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'

export function IosInstallSteps() {
  return (
    <ol className="flex flex-col gap-2.5 text-[14px] leading-snug text-text-muted">
      <li className="flex items-start gap-2.5">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-surface-hover text-accent">
          <Share size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden />
        </span>
        <span>
          Toque em <b className="text-text">Compartilhar</b> no Safari (no iOS 26 fica no menu <b className="text-text">•••</b>).
        </span>
      </li>
      <li className="flex items-start gap-2.5">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-surface-hover text-accent">
          <SquarePlus size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden />
        </span>
        <span>
          Escolha <b className="text-text">Adicionar à Tela de Início</b> e toque em <b className="text-text">Adicionar</b>.
        </span>
      </li>
    </ol>
  )
}

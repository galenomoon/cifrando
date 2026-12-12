import { SheetDialog } from './sheet-dialog'

type MidiSyncHelpDialogProps = {
  onClose: () => void
}

const SETUP_STEPS = [
  'Abra a Configuração de Áudio e MIDI do Mac, vá em Janela → Mostrar Estúdio MIDI, abra o Driver IAC e marque "Dispositivo está on-line".',
  'No Logic, abra Arquivo → Configurações do Projeto → Sincronização → MIDI.',
  'Em Destino 1, escolha "Driver IAC Barramento 1", marque Clock e "Song Position Pointer".',
  'Dê play no Logic: a barra de status do Cifrando mostra o compasso.',
]

export function MidiSyncHelpDialog({ onClose }: MidiSyncHelpDialogProps) {
  return (
    <SheetDialog title="Seguir o Logic" description="A cifra rola junto com o Logic. Se a seção tiver o compasso marcado, como [Refrão] @33, ela acende e vai para o topo quando o Logic chega lá." onClose={onClose}>
      <ol className="flex list-decimal flex-col gap-2 pl-5 text-[13.5px] leading-snug text-text-muted">
        {SETUP_STEPS.map(step => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className="mt-4 text-[12.5px] text-text-faint">Os compassos contam em 4/4. Sem compassos marcados, a rolagem liga com o play e para com o stop.</p>
    </SheetDialog>
  )
}

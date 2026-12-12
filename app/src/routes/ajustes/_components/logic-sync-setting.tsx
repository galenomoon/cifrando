import { SettingRow } from '../../../components/setting-row'
import { SwitchToggle } from '../../../components/switch-toggle'
import { useFollowLogicSetting } from '../../../hooks/use-follow-logic-setting'
import { useMidiSync } from '../../../hooks/use-midi-sync'
import { toggleFollowLogic } from '../../../stores/follow-logic-store'
import { LOGIC_SYNC_STEPS } from '../_constants/logic-sync-steps'

export function LogicSyncSetting() {
  const isFollowing = useFollowLogicSetting()
  const { hasSignal, isPlaying, bar } = useMidiSync()
  return (
    <div>
      <SettingRow label="Sincronizar com o Logic" hint="A cifra acompanha o play do Logic Pro pelo sync MIDI">
        <SwitchToggle label="Sincronizar com o Logic" isOn={isFollowing} onToggle={toggleFollowLogic} />
      </SettingRow>
      {isFollowing && (
        <div className="mt-4 flex flex-col gap-4 text-[13.5px] leading-snug text-text-muted">
          <p role="status" className="rounded-lg bg-surface-hover px-3 py-2.5 text-[13px]">
            {hasSignal ? `Recebendo do Logic: ${isPlaying ? 'tocando' : 'parado'} no compasso ${bar}.` : 'Ainda sem sinal do Logic. Siga os passos abaixo uma vez.'}
          </p>
          <ol className="flex list-decimal flex-col gap-2 pl-5">
            {LOGIC_SYNC_STEPS.map(step => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p>
            Para a cifra pular de seção junto com o Logic, marque no editor o compasso em que cada uma começa, como <code className="rounded bg-surface-hover px-1 font-mono text-[12.5px]">[Refrão] @33</code>. A seção acende e vai para o topo quando o Logic chega lá.
          </p>
          <p className="text-[12.5px] text-text-faint">Os compassos contam em 4/4. Sem compassos marcados, a rolagem liga com o play e para com o stop.</p>
        </div>
      )}
    </div>
  )
}

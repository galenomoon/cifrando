import { buildCifraClubUrl } from '@cifrando/core'
import { Check, Download } from 'lucide-react'
import { useState } from 'react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { saveImportedSong } from '../../../database/songs-repository'
import { importCifraClubSong } from '../../../services/cifra-club-api'
import type { CifraClubSearchResult } from '../../../services/cifra-club-api'
import { describeRequestFailure } from '../../../utils/describe-request-failure'

type SaveSearchResultButtonProps = {
  result: CifraClubSearchResult
  isSaved: boolean
}

type SaveStatus = 'idle' | 'saving' | 'offline' | 'error'

const FAILURE_MESSAGES: Record<'offline' | 'error', string> = {
  offline: 'Sem conexão',
  error: 'Não salvou',
}

export function SaveSearchResultButton({ result, isSaved }: SaveSearchResultButtonProps) {
  const [status, setStatus] = useState<SaveStatus>('idle')

  async function importAndSave() {
    setStatus('saving')
    const sourceUrl = buildCifraClubUrl(result.artistSlug, result.songSlug)
    try {
      const importedSong = await importCifraClubSong(sourceUrl)
      await saveImportedSong({ sourceUrl, title: importedSong.title, artist: importedSong.artist, originalKey: importedSong.key, content: importedSong.content })
      setStatus('idle')
    } catch (error) {
      setStatus(describeRequestFailure(error) ?? 'idle')
    }
  }

  if (isSaved) {
    return (
      <span className="flex items-center gap-1 px-2 text-[12px] text-accent">
        <Check size={14} strokeWidth={ICON_STROKE_WIDTH} />
        Salva
      </span>
    )
  }
  if (status === 'offline' || status === 'error') {
    return (
      <button type="button" onClick={importAndSave} className="h-9 rounded-lg px-3 text-[12.5px] text-text-muted hover:bg-surface-hover">
        {FAILURE_MESSAGES[status]} · tentar de novo
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={importAndSave}
      disabled={status === 'saving'}
      aria-label={`Salvar ${result.title}`}
      className="flex h-9 items-center gap-1.5 rounded-lg bg-surface-hover px-3 text-[13px] font-medium hover:bg-surface-active disabled:opacity-60"
    >
      <Download size={15} strokeWidth={ICON_STROKE_WIDTH} />
      {status === 'saving' ? 'Salvando…' : 'Salvar'}
    </button>
  )
}

import { MAXIMUM_MEDIA_LINKS, listValidMediaLinks, parseMediaLink } from '@cifrando/core'
import { Trash } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { MEDIA_PLATFORM_LABELS } from '../constants/media-platform-labels'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { setSongMediaLinks } from '../database/studio-repository'
import { FormField } from './form-field'
import { PrimaryButton } from './primary-button'
import { SheetDialog } from './sheet-dialog'

type MediaLinksDialogProps = {
  songId: string
  mediaLinks: string[]
  onClose: () => void
}

export function MediaLinksDialog({ songId, mediaLinks, onClose }: MediaLinksDialogProps) {
  const [newLink, setNewLink] = useState('')
  const [errorMessage, setErrorMessage] = useState<string>()
  const links = listValidMediaLinks(mediaLinks)
  const isFull = links.length >= MAXIMUM_MEDIA_LINKS

  async function addLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = parseMediaLink(newLink)
    if ('error' in result) return setErrorMessage(result.error)
    setErrorMessage(undefined)
    setNewLink('')
    await setSongMediaLinks(songId, [...links.map(link => link.url), result.link.url])
  }

  function removeLink(url: string) {
    return setSongMediaLinks(
      songId,
      links.filter(link => link.url !== url).map(link => link.url),
    )
  }

  return (
    <SheetDialog title="Links para ouvir" description="Vídeos do YouTube ou músicas do Spotify. Ficam num botão discreto, fora da cifra." onClose={onClose}>
      {links.length > 0 && (
        <ul aria-label="Links da música" className="mb-4 flex flex-col">
          {links.map(link => (
            <li key={link.url} className="flex items-center gap-2 border-b border-border py-2 last:border-b-0">
              <span className="w-16 shrink-0 text-[12px] font-medium text-text-faint">{MEDIA_PLATFORM_LABELS[link.platform]}</span>
              <span className="min-w-0 flex-1 truncate text-[13px]">{link.url}</span>
              <button type="button" aria-label={`Tirar o link ${link.url}`} onClick={() => removeLink(link.url)} className="grid size-9 place-items-center rounded-lg text-text-faint hover:bg-surface-hover hover:text-danger">
                <Trash size={15} strokeWidth={ICON_STROKE_WIDTH} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {isFull && <p className="text-[13px] text-text-muted">Já tem {MAXIMUM_MEDIA_LINKS} links, o máximo por música. Tire um para colocar outro.</p>}
      {!isFull && (
        <form onSubmit={addLink}>
          <FormField label="Novo link" name="link-para-ouvir" type="url" inputMode="url" placeholder="https://youtu.be/…" value={newLink} errorMessage={errorMessage} onChange={event => setNewLink(event.target.value)} />
          <PrimaryButton type="submit" disabled={!newLink.trim()} className="w-full">
            Adicionar
          </PrimaryButton>
        </form>
      )}
    </SheetDialog>
  )
}

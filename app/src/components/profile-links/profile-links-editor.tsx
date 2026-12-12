import { describeProfileLinkPlatform, parseProfileLink } from '@cifrando/core'
import type { PublicProfileLink } from '@cifrando/core'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { saveSessionProfileLinks } from '../../database/meta-repository'
import { usePublicResource } from '../../hooks/use-public-resource'
import { saveProfileLinks } from '../../services/profile-links-api'
import { fetchPublicProfile } from '../../services/public-profile-api'
import { showToast } from '../../stores/toast-store'
import { describeActionError } from '../../utils/describe-action-error'
import { PrimaryButton } from '../primary-button'
import { ProfileLinkItem } from './profile-link-item'

type ProfileLinksEditorProps = {
  username: string
  cachedLinks?: PublicProfileLink[]
}

const OFFLINE_MESSAGE = 'Sem conexão: os links do perfil só mudam com internet'

export function ProfileLinksEditor({ username, cachedLinks }: ProfileLinksEditorProps) {
  const profile = usePublicResource(username, fetchPublicProfile)
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const fetchedLinks = profile.status === 'ready' ? profile.resource.links : null
  const links = cachedLinks ?? fetchedLinks

  useEffect(() => {
    if (!fetchedLinks) return
    saveSessionProfileLinks(fetchedLinks)
  }, [fetchedLinks])

  async function storeLinks(urls: string[], successMessage: string) {
    setIsSaving(true)
    setError(null)
    try {
      await saveSessionProfileLinks(await saveProfileLinks(urls))
      setInput('')
      showToast(successMessage)
    } catch (saveError) {
      setError(describeActionError(saveError, OFFLINE_MESSAGE))
    }
    setIsSaving(false)
  }

  function addLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!links) return
    const parsed = parseProfileLink(input)
    if (parsed.error !== undefined) return setError(parsed.error)
    const otherUrls = links.filter(link => link.platform !== parsed.link.platform).map(link => link.url)
    storeLinks([...otherUrls, input.trim()], `${describeProfileLinkPlatform(parsed.link.platform)} no seu perfil`)
  }

  function removeLink(platform: PublicProfileLink['platform']) {
    if (!links) return
    storeLinks(
      links.filter(link => link.platform !== platform).map(link => link.url),
      `${describeProfileLinkPlatform(platform)} saiu do seu perfil`,
    )
  }

  return (
    <section className="mb-4">
      <h3 className="mb-1 text-[11px] font-semibold tracking-wider text-text-faint uppercase">Links</h3>
      {profile.status === 'loading' && !links && <p className="text-[13px] text-text-faint">Carregando seus links…</p>}
      {!links && (profile.status === 'offline' || profile.status === 'error' || profile.status === 'missing') && (
        <p className="text-[13px] text-text-faint">Conecte-se para ver e mudar os links do seu perfil.</p>
      )}
      {links && (
        <>
          <ul>
            {links.map(link => (
              <ProfileLinkItem key={link.platform} link={link} isDisabled={isSaving} onRemove={() => removeLink(link.platform)} />
            ))}
          </ul>
          <form onSubmit={addLink} className="mt-2 flex gap-2">
            <input
              type="url"
              inputMode="url"
              aria-label="Link do perfil"
              placeholder="Cole o link: Instagram, Spotify, YouTube…"
              autoComplete="off"
              value={input}
              onChange={event => setInput(event.target.value)}
              className="h-11 min-w-0 flex-1 rounded-lg border border-border bg-surface-secondary px-3 text-[14px] outline-none focus:border-accent"
            />
            <PrimaryButton type="submit" disabled={isSaving || !input.trim()}>
              Adicionar
            </PrimaryButton>
          </form>
        </>
      )}
      {error && (
        <p role="alert" className="mt-2 text-[13px] leading-snug text-danger">
          {error}
        </p>
      )}
    </section>
  )
}

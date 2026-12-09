import type { ProfileLinkPlatform } from '@cifrando/core'
import type { IconType } from 'react-icons'
import { SiApplemusic, SiBandcamp, SiDeezer, SiInstagram, SiSoundcloud, SiSpotify, SiTiktok, SiYoutube } from 'react-icons/si'

export const PROFILE_LINK_ICONS: Record<ProfileLinkPlatform, IconType> = {
  instagram: SiInstagram,
  tiktok: SiTiktok,
  youtube: SiYoutube,
  spotify: SiSpotify,
  'apple-music': SiApplemusic,
  deezer: SiDeezer,
  soundcloud: SiSoundcloud,
  bandcamp: SiBandcamp,
}

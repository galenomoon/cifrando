import { MicVocal } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { CirclePhoto } from './circle-photo'

type ArtistPhotoProps = {
  artist: string
  imageUrl: string
}

export function ArtistPhoto({ artist, imageUrl }: ArtistPhotoProps) {
  return <CirclePhoto source={imageUrl || null} label={artist} sizeClassName="size-10" fallback={<MicVocal aria-hidden size={18} strokeWidth={ICON_STROKE_WIDTH} />} />
}

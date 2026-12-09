import { Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Area } from 'react-easy-crop'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { removeProfilePhoto, uploadProfilePhoto } from '../../services/profile-photo-api'
import { showToast } from '../../stores/toast-store'
import { cropImageToJpeg } from '../../utils/crop-image-to-jpeg'
import { describeAccountChangeError } from '../../utils/describe-account-change-error'
import { PrimaryButton } from '../primary-button'
import { ProfilePhotoCropper } from './profile-photo-cropper'
import { ProfilePhotoPicker } from './profile-photo-picker'

type ProfilePhotoEditorProps = {
  hasPhoto: boolean
  onClose: () => void
}

const NOT_AN_IMAGE_MESSAGE = 'Esse arquivo não é uma imagem: escolha uma foto (JPG, PNG ou HEIC)'
const OFFLINE_MESSAGE = 'Sem conexão: a foto de perfil só muda com internet'

export function ProfilePhotoEditor({ hasPhoto, onClose }: ProfilePhotoEditorProps) {
  const [source, setSource] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!source) return
    return () => URL.revokeObjectURL(source)
  }, [source])

  function openFile(file: File) {
    setError(null)
    if (!file.type.startsWith('image/')) return setError(NOT_AN_IMAGE_MESSAGE)
    setSource(URL.createObjectURL(file))
  }

  async function runPhotoChange(change: () => Promise<void>, successMessage: string) {
    setIsSaving(true)
    setError(null)
    try {
      await change()
      showToast(successMessage)
      onClose()
    } catch (changeError) {
      setError(describeAccountChangeError(changeError, OFFLINE_MESSAGE))
    }
    setIsSaving(false)
  }

  function saveCroppedPhoto(area: Area) {
    return runPhotoChange(async () => uploadProfilePhoto(await cropImageToJpeg(source!, area)), 'Foto de perfil atualizada')
  }

  return (
    <div className="mb-4 rounded-xl border border-border p-3">
      {source && <ProfilePhotoCropper source={source} isSaving={isSaving} onCancel={() => setSource(null)} onConfirm={saveCroppedPhoto} />}
      {!source && <ProfilePhotoPicker onPick={openFile} />}
      {!source && (
        <div className="mt-2 flex gap-2">
          <PrimaryButton variant="secondary" className="flex-1" onClick={onClose}>
            Voltar
          </PrimaryButton>
          {hasPhoto && (
            <PrimaryButton variant="secondary" className="flex-1 text-danger" disabled={isSaving} onClick={() => runPhotoChange(removeProfilePhoto, 'Foto de perfil removida')}>
              <Trash2 size={16} strokeWidth={ICON_STROKE_WIDTH} />
              Remover foto
            </PrimaryButton>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="mt-2 text-[13px] leading-snug text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

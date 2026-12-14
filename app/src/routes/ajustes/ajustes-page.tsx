import { PageContainer } from '../../components/page-container'
import { PageHeader } from '../../components/page-header'
import { PrimaryButton } from '../../components/primary-button'
import { ProfileLinksEditor } from '../../components/profile-links/profile-links-editor'
import { useSession } from '../../hooks/use-session'
import { openAccountDialog } from '../../stores/account-dialog-store'
import { isDesktopShell } from '../../utils/is-desktop-shell'
import { LogicSyncSetting } from './_components/logic-sync-setting'
import { PasswordSettingsForm } from './_components/password-settings-form'
import { ProfilePhotoSetting } from './_components/profile-photo-setting'
import { ProfileSettingsForm } from './_components/profile-settings-form'
import { SettingsSection } from './_components/settings-section'
import { ThemeSetting } from './_components/theme-setting'

export function AjustesPage() {
  const session = useSession()
  if (session === undefined) return null
  return (
    <PageContainer>
      <PageHeader title="Ajustes" description="Sua conta e o jeito como o Cifrando funciona neste aparelho." />
      <div className="max-w-xl">
        {!session && (
          <SettingsSection title="Conta" description="Entre para mudar foto, nome, usuário, email e senha.">
            <PrimaryButton onClick={() => openAccountDialog()}>Entrar</PrimaryButton>
          </SettingsSection>
        )}
        {session && (
          <>
            <SettingsSection title="Perfil" description="É assim que as pessoas veem você nos repertórios e no seu perfil público.">
              <ProfilePhotoSetting user={session.user} />
              <ProfileSettingsForm key={session.user.id} user={session.user} />
            </SettingsSection>
            <SettingsSection title="Links do perfil">
              <ProfileLinksEditor username={session.user.username} cachedLinks={session.user.profileLinks} />
            </SettingsSection>
            <SettingsSection title="Senha" description="Ao trocar, os outros aparelhos saem da conta; este continua conectado.">
              <PasswordSettingsForm />
            </SettingsSection>
          </>
        )}
        <SettingsSection title="Aparência">
          <ThemeSetting />
        </SettingsSection>
        {isDesktopShell() && (
          <SettingsSection title="Logic Pro">
            <LogicSyncSetting />
          </SettingsSection>
        )}
      </div>
    </PageContainer>
  )
}

import type { ComponentType } from 'react'
import { Globe } from 'lucide-react'
import { FaAndroid, FaApple, FaWindows } from 'react-icons/fa'

type PlatformIcon = ComponentType<{ size?: number; className?: string }>

export type DownloadPlatform = {
  name: string
  requirement: string
  actionLabel: string
  href: string
  installHint: string
  Icon: PlatformIcon
}

const GITHUB_RELEASES = 'https://github.com/galenomoon'

export const DOWNLOAD_PLATFORMS: DownloadPlatform[] = [
  {
    name: 'Android',
    requirement: 'Android 8 ou mais novo',
    actionLabel: 'Baixar .apk',
    href: `${GITHUB_RELEASES}/cifrando-releases/releases/latest/download/cifrando.apk`,
    installHint: 'Abra o arquivo baixado e permita instalar desta fonte.',
    Icon: FaAndroid,
  },
  {
    name: 'Navegador',
    requirement: 'Qualquer aparelho',
    actionLabel: 'Abrir agora',
    href: '/',
    installHint: 'Funciona offline e dá para instalar pela opção “Instalar app” do navegador.',
    Icon: Globe,
  },
  {
    name: 'Mac',
    requirement: 'Apple Silicon, macOS 12+',
    actionLabel: 'Baixar .dmg',
    href: `${GITHUB_RELEASES}/cifrando-mac-releases/releases/latest/download/cifrando.dmg`,
    installHint: 'Arraste para Aplicativos. Na 1ª vez: Ajustes → Privacidade e Segurança → Abrir mesmo assim.',
    Icon: FaApple,
  },
  {
    name: 'Windows',
    requirement: 'Windows 10 ou 11',
    actionLabel: 'Baixar .exe',
    href: `${GITHUB_RELEASES}/cifrando-windows-releases/releases/latest/download/cifrando.exe`,
    installHint: 'Se aparecer “O Windows protegeu o computador”: Mais informações → Executar assim mesmo.',
    Icon: FaWindows,
  },
]

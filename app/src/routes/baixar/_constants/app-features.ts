import type { LucideIcon } from 'lucide-react'
import { ArrowUpDown, Cable, ListMusic, MicVocal, PenLine, Presentation, Search, Users, WifiOff } from 'lucide-react'

export type AppFeature = {
  title: string
  description: string
  Icon: LucideIcon
}

export const APP_FEATURES: AppFeature[] = [
  {
    title: 'Busca no Cifra Club',
    description: 'Ache qualquer cifra e salve na sua biblioteca. Sem anúncio, sem espera.',
    Icon: Search,
  },
  {
    title: 'Funciona offline',
    description: 'Tudo fica no aparelho. A internet só sincroniza quando aparece.',
    Icon: WifiOff,
  },
  {
    title: 'Repertórios',
    description: 'Monte o set do show, reordene arrastando e marque intervalos.',
    Icon: ListMusic,
  },
  {
    title: 'Modo Palco',
    description: 'Tela cheia, letra grande, duas colunas e troca de música com um toque.',
    Icon: Presentation,
  },
  {
    title: 'Tom e capotraste',
    description: 'Transponha, simplifique acordes e veja o formato no braço do violão.',
    Icon: ArrowUpDown,
  },
  {
    title: 'Estúdio de composição',
    description: 'Edite qualquer cifra ou escreva a sua, com acordes sugeridos e tom detectado direto no aparelho.',
    Icon: PenLine,
  },
  {
    title: 'Banda junta',
    description: 'Compartilhe repertórios e músicas com quem toca com você, cada um com seu papel.',
    Icon: Users,
  },
  {
    title: 'Modo letra para a plateia',
    description: 'Um link público com as letras do repertório, na ordem do show.',
    Icon: MicVocal,
  },
  {
    title: 'Segue o Logic via MIDI',
    description: 'No computador, a cifra acompanha a sessão e flutua por cima dos outros apps.',
    Icon: Cable,
  },
]

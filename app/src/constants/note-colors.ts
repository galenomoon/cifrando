export type NoteColor = {
  label: string
  value: string | null
}

export const NOTE_TEXT_COLORS: NoteColor[] = [
  { label: 'Padrão', value: null },
  { label: 'Vermelho', value: 'var(--color-note-red)' },
  { label: 'Laranja', value: 'var(--color-note-orange)' },
  { label: 'Amarelo', value: 'var(--color-note-yellow)' },
  { label: 'Verde', value: 'var(--color-note-green)' },
  { label: 'Azul', value: 'var(--color-note-blue)' },
  { label: 'Roxo', value: 'var(--color-note-purple)' },
]

export const NOTE_HIGHLIGHT_COLORS: NoteColor[] = [
  { label: 'Sem destaque', value: null },
  { label: 'Amarelo', value: 'var(--color-highlight-yellow)' },
  { label: 'Vermelho', value: 'var(--color-highlight-red)' },
  { label: 'Verde', value: 'var(--color-highlight-green)' },
  { label: 'Azul', value: 'var(--color-highlight-blue)' },
  { label: 'Roxo', value: 'var(--color-highlight-purple)' },
]

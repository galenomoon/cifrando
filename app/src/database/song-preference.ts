export type ColumnMode = 'one' | 'two' | 'auto'

export type SongPreference = {
  songId: string
  transposeOffset: number
  capo: number
  fontSize: number
  columns: ColumnMode
  simplify: boolean
  scrollSpeed: number
}

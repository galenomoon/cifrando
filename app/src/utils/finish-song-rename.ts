import { stopInlineRename } from '../stores/inline-rename-store'
import { closeSongMenu } from '../stores/song-menu-store'

export function finishSongRename() {
  stopInlineRename()
  closeSongMenu()
}

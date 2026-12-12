import { buildSheetBlockId } from './sheet-block-id'

export function scrollToSheetBlock(blockIndex: number) {
  document.getElementById(buildSheetBlockId(blockIndex))?.scrollIntoView({ block: 'start', behavior: 'smooth' })
}

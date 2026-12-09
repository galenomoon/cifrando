import { SegmentedControl } from '../../../components/segmented-control'
import { saveLibrarySortMode } from '../../../database/meta-repository'
import { useLibrarySortMode } from '../../../hooks/use-library-sort-mode'
import { LIBRARY_SORT_OPTIONS } from '../_constants/library-sort-options'

export function LibrarySortControl() {
  const sortMode = useLibrarySortMode()
  return <SegmentedControl label="Ordenar biblioteca" options={LIBRARY_SORT_OPTIONS} value={sortMode} onChange={mode => void saveLibrarySortMode(mode)} />
}

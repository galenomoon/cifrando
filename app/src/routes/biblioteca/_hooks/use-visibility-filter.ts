import { isLibraryVisibilityFilter } from '@cifrando/core'
import type { LibraryVisibilityFilter } from '@cifrando/core'
import { useSearchParams } from 'react-router'
import { VISIBILITY_SEARCH_PARAM } from '../_constants/library-visibility-options'

export function useVisibilityFilter() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedFilter = searchParams.get(VISIBILITY_SEARCH_PARAM)
  const filter: LibraryVisibilityFilter = isLibraryVisibilityFilter(requestedFilter) ? requestedFilter : 'all'

  function changeFilter(nextFilter: LibraryVisibilityFilter) {
    setSearchParams(
      currentParams => {
        const nextParams = new URLSearchParams(currentParams)
        if (nextFilter === 'all') nextParams.delete(VISIBILITY_SEARCH_PARAM)
        if (nextFilter !== 'all') nextParams.set(VISIBILITY_SEARCH_PARAM, nextFilter)
        return nextParams
      },
      { replace: true },
    )
  }

  return { filter, changeFilter }
}

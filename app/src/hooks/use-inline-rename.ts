import { useSyncExternalStore } from 'react'
import { readInlineRenameKey, subscribeToInlineRename } from '../stores/inline-rename-store'

export function useIsRenamingInline(key: string) {
  return useSyncExternalStore(subscribeToInlineRename, readInlineRenameKey) === key
}

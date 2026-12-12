import { useSyncExternalStore } from 'react'
import { readFollowLogic, subscribeToFollowLogic } from '../stores/follow-logic-store'

export function useFollowLogicSetting() {
  return useSyncExternalStore(subscribeToFollowLogic, readFollowLogic)
}

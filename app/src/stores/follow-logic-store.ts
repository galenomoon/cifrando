import { createPersistedToggle } from './create-persisted-toggle'

const followLogic = createPersistedToggle('cifrando:follow-logic', false)

export const readFollowLogic = followLogic.read
export const toggleFollowLogic = followLogic.toggle
export const subscribeToFollowLogic = followLogic.subscribe

import type { SyncEntity } from '@cifrando/core'
import { database } from './cifrando-database'

export function recordDeletions(entity: SyncEntity, ids: string[]) {
  const deletedAt = Date.now()
  return database.deletions.bulkPut(ids.map(id => ({ entity, id, deletedAt })))
}

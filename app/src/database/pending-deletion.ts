import type { SyncEntity } from '@cifrando/core'

export type PendingDeletion = {
  entity: SyncEntity
  id: string
  deletedAt: number
}

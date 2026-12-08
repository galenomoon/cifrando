type VersionedRecord = {
  updatedAt: Date
  deletedAt: Date | null
}

export function readRecordVersion(record: VersionedRecord | undefined): number | null {
  if (!record) return null
  return Math.max(record.updatedAt.getTime(), record.deletedAt?.getTime() ?? 0)
}

export function indexById<Record extends { id: string }>(records: Record[]) {
  return new Map(records.map(record => [record.id, record]))
}

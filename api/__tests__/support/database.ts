import { prisma } from '@/lib/prisma'

export const hasTestDatabase = Boolean(process.env.TEST_DATABASE_URL)
export const describeWithDatabase = hasTestDatabase ? describe : describe.skip

if (!hasTestDatabase) console.warn('Testes de banco pulados: defina TEST_DATABASE_URL para rodá-los')

export async function resetTestDatabase() {
  await prisma.$executeRawUnsafe(
    'TRUNCATE "SetlistItem", "Setlist", "SongPreference", "LibrarySong", "Session", "ListaItem", "Lista", "CifraPreference", "SavedCifra", "Cifra", "User" CASCADE',
  )
}

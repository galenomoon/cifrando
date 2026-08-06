# Playlist Navigation & Transpose Persistence

**Date:** 2026-08-06
**Status:** Approved

## Overview

Two features for the cifra viewer:

1. **Playlist navigation** — back/forward buttons when opening a song from a Lista
2. **Transpose persistence** — auto-save the user's preferred viewing key per cifra

## Data Model

New Prisma model:

```prisma
model CifraPreference {
  id              String   @id @default(cuid())
  userId          String
  cifraId         String
  transposeOffset Int      @default(0)
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  cifra           Cifra    @relation(fields: [cifraId], references: [id], onDelete: Cascade)

  @@unique([userId, cifraId])
}
```

Add `cifraPreferences CifraPreference[]` relation to both `User` and `Cifra` models.

`SavedCifra.transposeOffset` stays in the schema but is no longer used — migration to remove it is deferred.

## API

### `PATCH /api/cifras/[id]/preference`

Upserts the authenticated user's `CifraPreference` for the given cifra.

- **Auth:** required
- **Access check:** user must own the cifra OR the cifra must be public
- **Body:** `{ transposeOffset: number }`
- **Response:** `{ transposeOffset: number }`

## Viewer — Transpose Persistence

**On load (server-side):**
- Fetch `CifraPreference` for `(currentUser.id, cifra.id)` alongside the cifra
- Pass `savedTransposeOffset` as a prop to the client component
- Client initializes `transposeOffset` state with this value (falls back to `0`)

**On change:**
- Existing `ViewerFabGroup` already manages `transposeOffset` state
- After each change, debounce 1 second, then call `PATCH /api/cifras/[id]/preference`
- Save is silent — no loading indicator, no toast

## Viewer — Playlist Navigation

**Triggering context:**
- In the Lista viewer, song links render as `/app/[id]?listaId=<listaId>`

**Server-side in cifra viewer (`/app/app/[id]/page.tsx`):**
- Read `listaId` from `searchParams`
- If present, fetch the Lista's items (ordered by `order`) from the database
- Determine `prevItem` and `nextItem` relative to the current cifra's position
- Pass `{ listaId, listaTitle, prevCifra, nextCifra }` as props to the client component

**Client header (conditional):**

When `listaId` is present, the viewer header shows:

```
[← Anterior: "Título da música"]   [Nome da Lista]   [Próxima: "Título" →]
```

- Each button is a `<Link>` to `/app/[cifraId]?listaId=<listaId>`
- Buttons are visually disabled (pointer-events-none, reduced opacity) at list boundaries
- When `listaId` is absent, or when the current cifra is not found among the lista's items, the header falls back to the existing back button unchanged

## File Changes

| File | Change |
|------|--------|
| `prisma/schema.prisma` | Add `CifraPreference` model + relations |
| `prisma/migrations/...` | New migration |
| `app/api/cifras/[id]/preference/route.ts` | New PATCH endpoint |
| `app/app/[id]/page.tsx` | Fetch `CifraPreference` + lista context from `searchParams` |
| `app/app/[id]/_components/cifra-view-client.tsx` | Init transpose from saved pref, debounce auto-save |
| `app/app/[id]/_components/viewer-fab-group.tsx` | Emit `onTransposeChange` callback to trigger save |
| `app/app/[id]/_components/viewer-header.tsx` | Playlist nav buttons (new or updated component) |
| `app/app/listas/[id]/page.tsx` or `_components` | Add `?listaId=` to song links |

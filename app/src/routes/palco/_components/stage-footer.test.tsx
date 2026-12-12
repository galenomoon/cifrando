import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { StageEntry } from '../../../database/stage-setlist'
import { StageFooter } from './stage-footer'

function createEntry(id: string): StageEntry {
  return {
    id,
    setlistId: 'show',
    position: id,
    kind: 'song',
    songId: id,
    label: '',
    note: '',
    transposeOverride: null,
    addedById: null,
    updatedAt: 0,
    dirty: 0,
    song: null,
    transposeOffset: 0,
    songTransposeOffset: 0,
    capo: 0,
    simplify: false,
    scrollSpeed: 1,
    fontSize: 15,
    columns: 'one',
  }
}

describe('rodapé do palco', () => {
  it('música que ainda não chegou ao aparelho aparece como próxima sem nome nem tom', () => {
    render(
      <StageFooter
        entries={[createEntry('atual'), createEntry('proxima')]}
        currentIndex={0}
        songNumber={1}
        songTotal={2}
        onOpenList={vi.fn()}
        onOpenSettings={vi.fn()}
        canAutoScroll={false}
        isAutoScrolling={false}
        onToggleAutoScroll={vi.fn()}
      />
    )
    expect(screen.getByTestId('stage-upcoming')).toHaveTextContent(/^Próxima:$/)
  })
})

import { render, screen } from '@testing-library/react'
import { useLayoutEffect, useRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { ChordSheetEditor } from './chord-sheet-editor'
import type { ChordSheetEditorHandle } from './chord-sheet-editor'

function EditorWithEarlyInsert() {
  const editorRef = useRef<ChordSheetEditorHandle>(null)
  useLayoutEffect(() => {
    editorRef.current?.insertText('cedo demais')
  }, [])
  return <ChordSheetEditor initialContent="G  D" onChange={vi.fn()} suggestContinuation={() => null} editorRef={editorRef} />
}

describe('Editor de cifra', () => {
  it('ignora texto inserido antes de o editor existir', () => {
    render(<EditorWithEarlyInsert />)
    const editor = screen.getByRole('textbox', { name: 'Texto da cifra' })
    expect(editor).toHaveTextContent('G D')
    expect(editor).not.toHaveTextContent('cedo demais')
  })
})

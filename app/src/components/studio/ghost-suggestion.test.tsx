import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { ChordSheetEditor } from './chord-sheet-editor'
import { ghostSuggestions } from './ghost-suggestion'
import type { SuggestContinuation } from './ghost-suggestion'

function renderEditor(suggestContinuation: SuggestContinuation, initialContent = 'C  G') {
  const onChange = vi.fn()
  const { container } = render(<ChordSheetEditor initialContent={initialContent} onChange={onChange} suggestContinuation={suggestContinuation} />)
  return { onChange, container, editor: screen.getByRole('textbox', { name: 'Texto da cifra' }) }
}

function findGhost(container: HTMLElement) {
  return waitFor(() => {
    const ghost = container.querySelector<HTMLElement>('.cm-ghost-suggestion')
    if (!ghost) throw new Error('sem sugestão ainda')
    return ghost
  })
}

describe('Sugestão no editor', () => {
  it('mostra a sugestão depois do cursor e o Tab aceita', async () => {
    const suggest = vi.fn((content: string) => (content.endsWith('G') ? '  Am  F' : null))
    const { container, editor, onChange } = renderEditor(suggest)
    await userEvent.click(editor)
    await userEvent.keyboard('{Control>}{End}{/Control}')
    const ghost = await findGhost(container)
    expect(ghost).toHaveTextContent(/Am\s+F/)
    expect(ghost).toHaveAttribute('aria-label', 'Sugestão: Am  F. Tab para aceitar')
    await userEvent.keyboard('{Tab}')
    expect(onChange).toHaveBeenLastCalledWith('C  G  Am  F')
    await waitFor(() => expect(container.querySelector('.cm-ghost-suggestion')).toBeNull())
  })

  it('tocar na sugestão aceita, e Esc descarta', async () => {
    const { container, editor, onChange } = renderEditor(() => '  Am')
    await userEvent.click(editor)
    await userEvent.keyboard('{Control>}{End}{/Control}')
    fireEvent.mouseDown(await findGhost(container))
    expect(onChange).toHaveBeenLastCalledWith('C  G  Am')
    await userEvent.keyboard(' ')
    await findGhost(container)
    await userEvent.keyboard('{Escape}')
    expect(container.querySelector('.cm-ghost-suggestion')).toBeNull()
    await userEvent.keyboard('{Escape}')
  })

  it('sem sugestão, o Tab não escreve nada', async () => {
    const suggest = vi.fn(() => null)
    const { editor, onChange } = renderEditor(suggest)
    await userEvent.click(editor)
    await userEvent.keyboard('{Control>}{End}{/Control}{Tab}')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('com texto selecionado não sugere', async () => {
    const suggest = vi.fn(() => 'nunca')
    const view = new EditorView({ state: EditorState.create({ doc: 'C  G', extensions: ghostSuggestions(() => suggest) }), parent: document.body })
    view.dispatch({ selection: { anchor: 0, head: 4 } })
    await new Promise(resolve => setTimeout(resolve, 200))
    expect(suggest).not.toHaveBeenCalled()
    expect(view.dom.querySelector('.cm-ghost-suggestion')).toBeNull()
    view.destroy()
  })
})

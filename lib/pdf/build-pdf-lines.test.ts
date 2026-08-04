import { buildPDFLines } from './build-pdf-lines'

describe('buildPDFLines', () => {
  it('classifies chord lines', () => {
    const lines = buildPDFLines('Am  G\nLetra', 0, 'Am')
    expect(lines[0].type).toBe('chord')
    expect(lines[1].type).toBe('lyric')
  })

  it('transposes chord lines when offset > 0', () => {
    const lines = buildPDFLines('Am  G', 2, 'Am')
    expect(lines[0].type).toBe('chord')
    expect(lines[0].text).toBe('Bm  A')
  })

  it('does not transpose lyric lines', () => {
    const lines = buildPDFLines('Letra qualquer', 2, 'Am')
    expect(lines[0].text).toBe('Letra qualquer')
  })

  it('does not transpose chord-annotation lines', () => {
    const lines = buildPDFLines('(Am)', 2, 'Am')
    expect(lines[0].type).toBe('chord-annotation')
    expect(lines[0].text).toBe('(Am)')
  })

  it('preserves empty lines', () => {
    const lines = buildPDFLines('Am\n\nLetra', 0, 'Am')
    expect(lines[1].text).toBe('')
    expect(lines[1].type).toBe('lyric')
  })

  it('classifies section lines', () => {
    const lines = buildPDFLines('[Verso 1]', 0, '')
    expect(lines[0].type).toBe('section')
  })
})

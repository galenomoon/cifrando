import { describe, expect, it } from 'vitest'
import { buildCifraClubUrl, parseCifraClubPath } from './cifra-club-url'

describe('buildCifraClubUrl', () => {
  it('monta a URL da música', () => {
    expect(buildCifraClubUrl('toquinho', 'aquarela')).toBe('https://www.cifraclub.com.br/toquinho/aquarela/')
  })
})

describe('parseCifraClubPath', () => {
  it('extrai artista e música', () => {
    expect(parseCifraClubPath('https://www.cifraclub.com.br/toquinho/aquarela/')).toEqual({ artistSlug: 'toquinho', songSlug: 'aquarela' })
  })

  it('devolve null para outro domínio', () => {
    expect(parseCifraClubPath('https://exemplo.com/toquinho/aquarela/')).toBeNull()
  })

  it('devolve null quando falta a música', () => {
    expect(parseCifraClubPath('https://www.cifraclub.com.br/toquinho/')).toBeNull()
  })
})

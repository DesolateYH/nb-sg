import { describe, it, expect } from 'vitest'
import { rideTaleGuide } from '../shared/companion/rideTaleGuide'
import { rideTale } from '../shared/world/travelTale'

describe('rideTaleGuide', () => {
  it('matches ride tale', () => {
    expect(rideTaleGuide('cun', 'xigu1')).toBe(rideTale('cun', 'xigu1'))
  })
  it('bad ids give empty', () => { expect(rideTaleGuide('constructor', 'cun')).toBe('') })
})

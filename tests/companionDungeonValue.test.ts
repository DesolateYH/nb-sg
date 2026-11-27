import { describe, it, expect } from 'vitest'
import { dungeonValue, dungeonValueText } from '../shared/companion/dungeonValue'
import { DUNGEON_DEFS } from '../shared/dungeon'

describe('dungeonValue', () => {
  it('waves plus entry level', () => {
    const d = DUNGEON_DEFS.zhulin_miyuan
    expect(dungeonValue(d)).toBe(d.layers * d.wavesPerLayer * 10 + d.entryLevel * 3)
  })
  it('bad def gives zero', () => {
    expect(dungeonValue(null)).toBe(0)
    expect(dungeonValue({ layers: NaN, wavesPerLayer: 2, entryLevel: 1 })).toBe(0)
  })
  it('text', () => { expect(dungeonValueText(DUNGEON_DEFS.zhulin_miyuan)).toContain('波') })
})

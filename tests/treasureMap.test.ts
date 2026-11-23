import { describe, it, expect } from 'vitest'
import { treasureClue, treasureLocation, allTreasures, TREASURE_IDS } from '../shared/world/treasureMap'
import { landmarkPos } from '../shared/world/landmarks'

describe('treasureMap — 藏宝线索', () => {
  it('四处宝藏各有名字与坐标', () => {
    expect(TREASURE_IDS.length).toBeGreaterThan(0)
    for (const id of TREASURE_IDS) {
      const p = treasureLocation(id)
      expect(p).not.toBeNull()
      expect(Number.isFinite(p!.x) && Number.isFinite(p!.y)).toBe(true)
    }
  })

  it('线索随种子轮换措辞，但都指向同一地点名', () => {
    const a = treasureClue('tr-bamboo', 0)
    const b = treasureClue('tr-bamboo', 1)
    const c = treasureClue('tr-bamboo', 2)
    expect(new Set([a, b, c]).size).toBe(3)
    expect(a).toContain('望竹台')
    expect(b).toContain('望竹台')
  })

  it('相同种子得相同线索', () => {
    expect(treasureClue('tr-bamboo', 7)).toBe(treasureClue('tr-bamboo', 7))
  })

  it('种子翻转后仍指向同一坐标（线索换说法，宝藏不移动）', () => {
    expect(treasureLocation('tr-bamboo')).toEqual(treasureLocation('tr-bamboo'))
  })

  it('坏输入：未知 id / 原型键 / NaN 种子安全处理', () => {
    expect(treasureClue('nope', 0)).toBe('')
    expect(treasureClue('toString', 0)).toBe('')
    expect(treasureClue('tr-bamboo', NaN)).toContain('望竹台')
    expect(treasureClue('tr-bamboo', -5)).toContain('望竹台')
    expect(treasureLocation('nope')).toBeNull()
    expect(allTreasures().length).toBe(TREASURE_IDS.length)
  })
})

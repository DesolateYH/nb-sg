import { describe, expect, it } from 'vitest'
import { festivalGatherMul } from '../shared/festival'
import { GATHER_RESPAWN_S } from '../shared/gather'
import { GATHER_SURGE, gatherRespawnS, gatherSurgeAt } from '../shared/gatherSurge'
import { worldEventAt } from '../shared/worldEvent'

const SCAN = 2_000_000
const findTick = (pred: (t: number) => boolean): number => {
  for (let t = 0; t < SCAN; t++) if (pred(t)) return t
  return -1
}
const isCaravan = (t: number): boolean => worldEventAt(t).id === 'caravan'

describe('gatherSurge 变异硬化', () => {
  it('只有山货丰收时来源写山货丰收，冷却与产量取丰收的倍率', () => {
    // 取倍率严格在 1 与 2 之间的时刻：倍率正好为 2 时产量取 max 与其它写法无法区分
    const t = findTick((x) => {
      const m = festivalGatherMul(x)
      return m > 1 && m < 2 && !isCaravan(x)
    })
    expect(t).toBeGreaterThanOrEqual(0)
    const s = gatherSurgeAt(t)
    expect(s.active).toBe(true)
    expect(s.source).toBe('山货丰收')
    expect(s.respawnMul).toBe(GATHER_SURGE.festivalRespawnMul)
    expect(s.yieldMul).toBeCloseTo(festivalGatherMul(t), 10)
  })

  it('只有商队过境时产量取商队的 1.5 倍，不被其它分支顶掉', () => {
    const t = findTick((x) => isCaravan(x) && festivalGatherMul(x) <= 1)
    expect(t).toBeGreaterThanOrEqual(0)
    const s = gatherSurgeAt(t)
    expect(s.source).toBe('商队过境')
    expect(s.respawnMul).toBe(GATHER_SURGE.caravanRespawnMul)
    expect(s.yieldMul).toBe(GATHER_SURGE.caravanYieldMul)
  })

  it('既无丰收也无商队时完全空闲，没有来源文案', () => {
    const t = findTick((x) => festivalGatherMul(x) <= 1 && !isCaravan(x))
    expect(gatherSurgeAt(t)).toEqual({ active: false, respawnMul: 1, yieldMul: 1, source: '' })
  })

  it('基础冷却为 0 时回落到默认冷却，为 1 秒时按 1 秒计', () => {
    const t = findTick((x) => festivalGatherMul(x) <= 1 && !isCaravan(x))
    expect(gatherRespawnS(t, 0)).toBe(GATHER_RESPAWN_S)
    expect(gatherRespawnS(t, 1)).toBe(1)
  })
})

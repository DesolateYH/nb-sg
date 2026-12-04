import { describe, expect, it } from 'vitest'
import type { PavingStone } from '../client/render/pavingScatter'
import { pavingLegendText } from '../client/ui/pavingGuide'

// 变异硬化：撒点总览的坏条目守卫（空条目整段拒绝，不能抛错），以及宽度区间的最小/最大两端。
describe('pavingGuide 变异硬化', () => {
  it('撒点数据里有空条目时整段总览为空串，不抛错', () => {
    const ok = { x: 0, y: 0, w: 10, alpha: 1 } as PavingStone
    expect(pavingLegendText([null as unknown as PavingStone, ok])).toBe('')
  })

  it('石宽区间取最小与最大两端', () => {
    const a = { x: 0, y: 0, w: 10, alpha: 1 } as PavingStone
    const b = { x: 5, y: 5, w: 20, alpha: 1 } as PavingStone
    expect(pavingLegendText([a, b])).toBe('村口石铺 · 2 处石缝 · 石宽 10–20px')
  })
})

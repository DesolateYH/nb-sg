import { describe, it, expect } from 'vitest'
import { mobFootDustOf } from '../client/render/mobStage'

/**
 * ActorAnim 早就吐了 footfall（落脚那一瞬），但只有玩家接了它 ——
 * 怪跑起来脚下一尘不染，和同屏玩家的动作重量对不上。
 * 这里把「这一帧要不要扬土、扬几团、偏多少」做成纯函数，
 * 由 renderMobs 接上。数量与间距是 demo 自创的表现参数。
 */
describe('mobFootDustOf —— 怪跑动的落脚扬尘', () => {
  it('只有跑动且落脚那一帧才扬土', () => {
    expect(mobFootDustOf('run', true, false, 10)).toEqual({
      emit: true, offsets: [0],
    })
    expect(mobFootDustOf('run', false, false, 10).emit).toBe(false)
    for (const anim of ['idle', 'attack', 'cast', 'dead'] as const) {
      expect(mobFootDustOf(anim, true, false, 10).emit).toBe(false)
    }
  })

  it('精英左右各一团，普通怪一团居中', () => {
    const e = mobFootDustOf('run', true, true, 10)
    expect(e.emit).toBe(true)
    expect(e.offsets).toEqual([-10, 10])
    expect(mobFootDustOf('run', true, false, 10).offsets).toEqual([0])
  })

  it('坏间距不产出 NaN 偏移', () => {
    for (const half of [NaN, Infinity, -Infinity, undefined as unknown as number]) {
      const e = mobFootDustOf('run', true, true, half)
      expect(e.offsets.every((x) => Number.isFinite(x))).toBe(true)
    }
  })
})

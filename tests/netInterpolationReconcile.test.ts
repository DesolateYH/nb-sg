import { describe, it, expect } from 'vitest'
import { Interpolator } from '../client/net/Interpolator'
import { driftMode } from '../client/net/Reconciler'

interface Ent { id: string; x: number; y: number }

/**
 * 本地玩家的纠偏（Reconciler.driftMode）与远端实体的插值（Interpolator）
 * 是两套独立的位移平滑机制，但「什么算瞬移」必须是同一个口径：
 * 同一段位移，不能本地吸附、远端却滑过去。这一组钉住两者的边界一致。
 */
describe('插值与和解的瞬移判据一致', () => {
  it('240px 是两边同一个边界：本地纠偏吸附，远端插值也吸附', () => {
    expect(driftMode(240)).toBe('snap')
    const interp = new Interpolator<Ent>()
    interp.push(1000, [{ id: 'a', x: 0, y: 0 }])
    interp.push(1050, [{ id: 'a', x: 240, y: 0 }])
    expect(interp.sample(1025)[0].x).toBe(240)
  })

  it('239.999px 两边都还按连续运动处理：本地平滑，远端插值', () => {
    expect(driftMode(239.999)).toBe('smooth')
    const interp = new Interpolator<Ent>()
    interp.push(1000, [{ id: 'a', x: 0, y: 0 }])
    interp.push(1050, [{ id: 'a', x: 239.999, y: 0 }])
    expect(interp.sample(1025)[0].x).toBeCloseTo(119.9995, 6)
  })

  it('瞬移吸附不会把新出现的实体变成内部引用 —— 两条路径都返回副本', () => {
    const interp = new Interpolator<Ent>()
    interp.push(1000, [{ id: 'a', x: 0, y: 0 }])
    interp.push(1050, [{ id: 'a', x: 900, y: 0 }])
    const out = interp.sample(1025)
    out[0].x = -1
    expect(interp.sample(1025)[0].x).toBe(900)
  })
})

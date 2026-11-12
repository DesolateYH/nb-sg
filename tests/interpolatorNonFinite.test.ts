import { describe, it, expect } from 'vitest'
import { Interpolator } from '../client/net/Interpolator'

interface Ent { id: string; x: number; y: number }

/**
 * 远端快照里出现非有限坐标（NaN / Infinity）时，采样不能把 NaN
 * 传播给渲染层：Math.hypot(NaN) >= 240 是 false，会掉进插值分支
 * 算出 NaN。策略：新帧坏了就守住上一帧，好帧来了就吸附过去。
 */
describe('Interpolator 非有限坐标守门', () => {
  it('新帧 x 为 NaN 时守住上一帧位置，不向外传播 NaN', () => {
    const interp = new Interpolator<Ent>()
    interp.push(1000, [{ id: 'a', x: 10, y: 20 }])
    interp.push(1050, [{ id: 'a', x: NaN, y: 30 }])
    const [a] = interp.sample(1025)
    expect(Number.isFinite(a.x)).toBe(true)
    expect(Number.isFinite(a.y)).toBe(true)
    expect(a.x).toBe(10)
    expect(a.y).toBe(20)
  })

  it('新帧为 Infinity 时同样守住上一帧', () => {
    const interp = new Interpolator<Ent>()
    interp.push(1000, [{ id: 'a', x: 10, y: 20 }])
    interp.push(1050, [{ id: 'a', x: Infinity, y: 20 }])
    const [a] = interp.sample(1025)
    expect(Number.isFinite(a.x)).toBe(true)
    expect(a.x).toBe(10)
  })

  it('旧帧坏了、新帧正常时吸附到新帧', () => {
    const interp = new Interpolator<Ent>()
    interp.push(1000, [{ id: 'a', x: NaN, y: NaN }])
    interp.push(1050, [{ id: 'a', x: 40, y: 50 }])
    const [a] = interp.sample(1025)
    expect(a.x).toBe(40)
    expect(a.y).toBe(50)
  })

  it('钳到最新帧时新帧非有限则回退上一帧有限位置', () => {
    const interp = new Interpolator<Ent>()
    interp.push(1000, [{ id: 'a', x: 10, y: 20 }])
    interp.push(1050, [{ id: 'a', x: NaN, y: 30 }])
    const [a] = interp.sample(9999)
    expect(Number.isFinite(a.x)).toBe(true)
    expect(a.x).toBe(10)
    expect(a.y).toBe(20)
  })

  it('钳到最旧帧时最旧帧非有限则向前找有限位置', () => {
    const interp = new Interpolator<Ent>()
    interp.push(1000, [{ id: 'a', x: NaN, y: 0 }])
    interp.push(1050, [{ id: 'a', x: 40, y: 50 }])
    const [a] = interp.sample(0)
    expect(Number.isFinite(a.x)).toBe(true)
    expect(a.x).toBe(40)
    expect(a.y).toBe(50)
  })

  it('夹住的两帧都坏时回退缓冲里最近的有限位置', () => {
    const interp = new Interpolator<Ent>()
    interp.push(1000, [{ id: 'a', x: 10, y: 20 }])
    interp.push(1050, [{ id: 'a', x: NaN, y: NaN }])
    interp.push(1100, [{ id: 'a', x: NaN, y: NaN }])
    const [a] = interp.sample(1075)
    expect(Number.isFinite(a.x)).toBe(true)
    expect(a.x).toBe(10)
    expect(a.y).toBe(20)
  })

  it('重现实体的新帧损坏但更早帧有限时回退有限位置', () => {
    const interp = new Interpolator<Ent>()
    interp.push(1000, [{ id: 'a', x: 0, y: 0 }])
    interp.push(1050, [])
    interp.push(1100, [{ id: 'a', x: NaN, y: NaN }])
    const [a] = interp.sample(1075)
    expect(Number.isFinite(a.x)).toBe(true)
    expect(a.x).toBe(0)
    expect(a.y).toBe(0)
  })

  it('缓冲里没有任何有限位置时原样返回（无可回退）', () => {    const interp = new Interpolator<Ent>()
    interp.push(1000, [{ id: 'a', x: NaN, y: 0 }])
    interp.push(1050, [{ id: 'a', x: NaN, y: 1 }])
    // 没有任何有限位置可回退：不断言具体值，只要求不崩且仍返回副本
    const [a] = interp.sample(1025)
    expect(a.id).toBe('a')
  })
})

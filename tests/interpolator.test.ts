import { describe, it, expect, beforeEach } from 'vitest'
import { Interpolator } from '../client/net/Interpolator'

interface Ent { id: string; x: number; y: number; hp: number }

function ent(id: string, x: number, y: number, hp = 10): Ent {
  return { id, x, y, hp }
}

describe('Interpolator', () => {
  let interp: Interpolator<Ent>

  beforeEach(() => {
    interp = new Interpolator<Ent>()
  })

  it('两帧之间取中点做线性插值', () => {
    interp.push(1000, [ent('a', 0, 100)])
    interp.push(1050, [ent('a', 100, 200)])
    const [a] = interp.sample(1025)
    expect(a.x).toBeCloseTo(50, 6)
    expect(a.y).toBeCloseTo(150, 6)
  })

  it('非中点按比例插值', () => {
    interp.push(1000, [ent('a', 0, 0)])
    interp.push(1100, [ent('a', 100, 0)])
    expect(interp.sample(1080)[0].x).toBeCloseTo(80, 6)
  })

  it('非位置字段取较新那帧的值', () => {
    interp.push(1000, [ent('a', 0, 0, 10)])
    interp.push(1050, [ent('a', 100, 0, 3)])
    expect(interp.sample(1025)[0].hp).toBe(3)
  })

  it('渲染时间超过最新帧时钳到最新帧', () => {
    interp.push(1000, [ent('a', 0, 0)])
    interp.push(1050, [ent('a', 100, 0)])
    expect(interp.sample(9999)[0].x).toBe(100)
  })

  it('渲染时间早于最旧帧时钳到最旧帧', () => {
    interp.push(1000, [ent('a', 10, 0)])
    interp.push(1050, [ent('a', 100, 0)])
    expect(interp.sample(0)[0].x).toBe(10)
  })

  it('只有一帧时直接返回该帧', () => {
    interp.push(1000, [ent('a', 7, 8)])
    expect(interp.sample(1234)).toEqual([ent('a', 7, 8)])
  })

  it('没有任何帧时返回空数组', () => {
    expect(interp.sample(1000)).toEqual([])
  })

  it('新出现的实体在旧帧里找不到时，直接用新帧位置', () => {
    interp.push(1000, [ent('a', 0, 0)])
    interp.push(1050, [ent('a', 100, 0), ent('b', 500, 0)])
    const out = interp.sample(1025)
    expect(out.find((e) => e.id === 'b')!.x).toBe(500)
  })

  it('消失的实体不再出现在采样结果里', () => {
    interp.push(1000, [ent('a', 0, 0), ent('b', 500, 0)])
    interp.push(1050, [ent('a', 100, 0)])
    const ids = interp.sample(1025).map((e) => e.id)
    expect(ids).toEqual(['a'])
  })

  it('缓冲区不会无限增长', () => {
    for (let i = 0; i < 500; i++) interp.push(1000 + i * 50, [ent('a', i, 0)])
    expect(interp.sample(1000 + 499 * 50)[0].x).toBe(499)
    expect(interp.bufferSize).toBeLessThanOrEqual(40)
  })

  it('clear 后回到空状态', () => {
    interp.push(1000, [ent('a', 0, 0)])
    interp.clear()
    expect(interp.sample(1000)).toEqual([])
  })

  it('采样恰好落在中间帧时，位置与实体集合都属于该帧', () => {
    interp.push(1000, [ent('a', 0, 0), ent('old', 500, 0)])
    const middle = [ent('a', 100, 50, 3), ent('new', 700, 0)]
    interp.push(1050, middle)
    interp.push(1100, [ent('a', 200, 100, 1), ent('future', 900, 0)])

    expect(interp.sample(1050)).toEqual(middle)
  })

  it('采样结果被调用方改动，不污染缓冲区 —— 返回的是副本', () => {
    interp.push(1000, [ent('a', 10, 20)])
    const out = interp.sample(1000)
    out[0].x = 999
    out.push(ent('b', 0, 0))
    // 缓冲区里仍是原帧
    expect(interp.sample(1000)).toEqual([ent('a', 10, 20)])
    expect(interp.sample(0)).toEqual([ent('a', 10, 20)])
  })

  it('钳位采样也不向外泄漏内部引用', () => {
    interp.push(1000, [ent('a', 1, 2)])
    interp.push(1050, [ent('a', 3, 4)])
    interp.sample(0)[0].x = 777
    interp.sample(9999)[0].x = 888
    expect(interp.sample(0)[0].x).toBe(1)
    expect(interp.sample(9999)[0].x).toBe(3)
    expect(interp.sample(1025)[0].x).toBeCloseTo(2, 6)
  })

  it('新出现的实体也返回副本 —— 调用方改动不污染缓冲区', () => {
    interp.push(1000, [ent('a', 0, 0)])
    interp.push(1050, [ent('a', 100, 0), ent('b', 500, 0)])
    const out = interp.sample(1025)
    out.find((e) => e.id === 'b')!.x = 9999
    // 缓冲区里的新帧仍是 500，采样结果也不再受影响
    expect(interp.sample(1025).find((e) => e.id === 'b')!.x).toBe(500)
    expect(interp.sample(1050).find((e) => e.id === 'b')!.x).toBe(500)
  })

  it('两帧之间瞬移的实体直接吸附，不插值 —— 回城符/复活不该滑过去', () => {
    interp.push(1000, [ent('a', 0, 0)])
    interp.push(1050, [ent('a', 2000, 0)])
    expect(interp.sample(1025)[0].x).toBe(2000)
  })

  it('小幅位移仍然插值 —— 阈值不能把正常移动也截断', () => {
    interp.push(1000, [ent('a', 0, 0)])
    interp.push(1050, [ent('a', 30, 0)])
    expect(interp.sample(1025)[0].x).toBe(15)
  })

  it('瞬移阈值之上但同向的位移也吸附 —— 判据是距离不是方向', () => {
    interp.push(1000, [ent('a', 0, 0)])
    interp.push(1050, [ent('a', 0, 500)])
    expect(interp.sample(1025)[0].y).toBe(500)
  })

  it('裁剪满缓冲后，仍在保留的最旧两帧之间正常插值', () => {
    for (let i = 0; i < 41; i++) interp.push(1000 + i * 50, [ent('a', i * 100, 0)])

    expect(interp.bufferSize).toBe(40)
    expect(interp.sample(0)).toEqual([ent('a', 100, 0)])
    expect(interp.sample(1075)).toEqual([ent('a', 150, 0)])
    expect(interp.sample(Infinity)).toEqual([ent('a', 4000, 0)])
  })

  it('timeMs 非有限的帧直接丢弃 —— 不污染括号定位', () => {
    interp.push(100, [ent('a', 0, 0)])
    interp.push(NaN, [ent('a', 999, 0)])
    expect(interp.bufferSize).toBe(1)
    // 最新有效帧仍是 100 那帧：钳到它，不该滑向 999
    expect(interp.sample(9999)[0].x).toBe(0)
  })

  it('坐标非有限的实体在入队时剔掉 —— NaN 不透传给采样', () => {
    interp.push(100, [ent('a', NaN, 0)])
    interp.push(200, [ent('a', 100, 0)])
    // 坏帧里 a 被剔掉，等于 200 帧新出现：直接取新位置，不插出 NaN
    const out = interp.sample(150)[0].x
    expect(Number.isFinite(out)).toBe(true)
    expect(out).toBe(100)
  })

  it('Infinity 坐标同样剔掉 —— 不触发瞬移吸附误判', () => {
    interp.push(100, [ent('a', 0, 0)])
    interp.push(200, [ent('a', Infinity, 0)])
    // 坏实体被剔掉后 200 帧里没有 a：采样里也不该有 a
    expect(interp.sample(150).find((e) => e.id === 'a')).toBeUndefined()
  })

  it('sample(NaN) 退化到最新帧 —— 否则 t=NaN 让所有插值坐标变成 NaN', () => {
    interp.push(1000, [ent('a', 0, 0)])
    interp.push(1100, [ent('a', 100, 0)])
    const out = interp.sample(NaN)
    expect(out).toHaveLength(1)
    expect(Number.isFinite(out[0].x)).toBe(true)
    expect(out[0].x).toBe(100)
  })

  it('入队后调用方再改实体，不污染缓冲区 —— 入队时拷一层', () => {
    const e = ent('a', 0, 0)
    interp.push(1000, [e])
    e.x = NaN // 调用方复用对象：守门只看入队瞬间，之后再改必须影响不到缓冲
    interp.push(1050, [ent('a', 100, 0)])
    expect(interp.sample(1025)[0].x).toBeCloseTo(50, 6)
  })
})

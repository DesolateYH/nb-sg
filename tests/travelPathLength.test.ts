import { describe, it, expect } from 'vitest'
import { pathLength, stationDistance } from '../shared/travel'
import { waystationOf } from '../shared/waystation'

describe('路径长度 pathLength', () => {
  it('单座 / 空表 / 非数组都是 0', () => {
    expect(pathLength([])).toBe(0)
    expect(pathLength(['cun'])).toBe(0)
    expect(pathLength(null as unknown as string[])).toBe(0)
    expect(pathLength('cun' as unknown as string[])).toBe(0)
  })

  it('两座 = 两站直线距离', () => {
    const a = waystationOf('cun')!
    const b = waystationOf('xigu1')!
    expect(pathLength(['cun', 'xigu1'])).toBeCloseTo(stationDistance(a, b))
  })

  it('多座 = 逐段相加', () => {
    const ids = ['cun', 'xigu1', 'xigu2', 'guji2']
    let want = 0
    for (let i = 1; i < ids.length; i++) {
      want += stationDistance(waystationOf(ids[i - 1])!, waystationOf(ids[i])!)
    }
    expect(pathLength(ids)).toBeCloseTo(want)
  })

  it('未知 id 被跳过，不产生 NaN，也不把它当一站连出假边', () => {
    const withBad = pathLength(['cun', '__proto__', 'xigu1', 42 as unknown as string])
    expect(Number.isFinite(withBad)).toBe(true)
    expect(withBad).toBeCloseTo(pathLength(['cun', 'xigu1']))
  })

  it('重复 id 相邻时该段为 0，总长不被污染', () => {
    expect(pathLength(['cun', 'cun', 'cun'])).toBe(0)
  })

  it('结果恒为有限数', () => {
    expect(Number.isFinite(pathLength(['guji1', 'guji2', 'guji3', 'guji4']))).toBe(true)
  })
})

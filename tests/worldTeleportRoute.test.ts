import { describe, it, expect } from 'vitest'
import { teleportRoute } from '../shared/world/travel'
import { WAYSTATIONS, waystationOf } from '../shared/waystation'

describe('teleportRoute 传送路径', () => {
  it('同一座驿站：路径只有它自己', () => {
    expect(teleportRoute('cun', 'cun')).toEqual([waystationOf('cun')!.id])
  })

  it('相邻直达：返回起点→终点两座', () => {
    const r = teleportRoute('cun', 'xigu1')
    expect(r[0]).toBe('cun')
    expect(r[r.length - 1]).toBe('xigu1')
    expect(r).toContain('xigu1')
  })

  it('任意两站：路径首尾正确、全为真驿站、无重复', () => {
    for (const a of WAYSTATIONS) {
      const r = teleportRoute(a.id, 'guji3')
      expect(r[0]).toBe(a.id)
      expect(r[r.length - 1]).toBe('guji3')
      expect(new Set(r).size).toBe(r.length)
      for (const id of r) expect(waystationOf(id)).toBeTruthy()
    }
  })

  it('坏 id / 原型键 / 非字符串返回空数组', () => {
    expect(teleportRoute('nope', 'cun')).toEqual([])
    expect(teleportRoute('cun', 'nope')).toEqual([])
    expect(teleportRoute('toString', 'cun')).toEqual([])
    expect(teleportRoute(3 as never, 'cun')).toEqual([])
  })
})

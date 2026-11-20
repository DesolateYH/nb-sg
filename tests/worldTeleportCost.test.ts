import { describe, it, expect } from 'vitest'
import { teleportCost } from '../shared/world/travel'
import { WAYSTATIONS, waystationOf } from '../shared/waystation'

describe('teleportCost 按目的地所在带定档', () => {
  it('中心村免费，溪谷 30，古迹 60', () => {
    expect(teleportCost('xigu1', 'cun')).toBe(0)
    expect(teleportCost('cun', 'xigu1')).toBe(30)
    expect(teleportCost('cun', 'guji1')).toBe(60)
  })

  it('车费只由目的地的既有 fee 决定（不另造一套档位）', () => {
    for (const w of WAYSTATIONS) {
      expect(teleportCost('cun', w.id)).toBe(w.fee)
    }
  })

  it('起点未知 / 终点未知 / 原型键 / 非字符串返回 0', () => {
    expect(teleportCost('nope', 'cun')).toBe(0)
    expect(teleportCost('cun', 'nope')).toBe(0)
    expect(teleportCost('toString', 'cun')).toBe(0)
    expect(teleportCost('cun', 'toString')).toBe(0)
    expect(teleportCost(3 as never, 'cun')).toBe(0)
  })

  it('同源：与 waystationOf 的 fee 一致', () => {
    expect(teleportCost('cun', 'guji3')).toBe(waystationOf('guji3')!.fee)
  })
})

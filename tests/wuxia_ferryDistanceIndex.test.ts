import { describe, it, expect } from 'vitest'
import { FERRY_ROUTES } from '../shared/world/coastline'
import { ROWS, rowOf, hasRow, rowsByCat, numOf, topByNum } from '../shared/world/wuxia/ferryDistanceIndex'

describe('航程索引', () => {
  it('索引行数与源表一致且冻结到元素', () => {
    expect(ROWS.length).toBe(FERRY_ROUTES.length)
    expect(Object.isFrozen(ROWS)).toBe(true)
    expect(ROWS.every((r) => Object.isFrozen(r))).toBe(true)
  })
  it('按 id 命中返回副本，改写不污染共享表', () => {
    const id = String(FERRY_ROUTES[0].id)
    const a = rowOf(id)!; const b = rowOf(id)!
    expect(a).not.toBe(b)
    a.name = '篡改'
    expect(ROWS[0].name).not.toBe('篡改')
  })
  it('坏 id / 原型链键一律查不到', () => {
    expect(rowOf('__proto__')).toBeNull()
    expect(rowOf('constructor')).toBeNull()
    expect(rowOf(42)).toBeNull()
    expect(rowOf(null)).toBeNull()
    expect(hasRow('__proto__')).toBe(false)
  })
  it('按类别筛选：非字符串返回空，命中返回副本', () => {
    const cat = String(FERRY_ROUTES[0].id)
    const rows = rowsByCat(cat)
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every((r) => r.cat === cat)).toBe(true)
    expect(rowsByCat(null)).toEqual([])
  })
  it('数值读数与降序榜：坏输入退化', () => {
    expect(numOf(String(FERRY_ROUTES[0].id))).toBe(FERRY_ROUTES[0].fare)
    expect(numOf('nope')).toBe(0)
    expect(topByNum(null)).toEqual([])
    expect(topByNum(2).length).toBeLessThanOrEqual(2)
  })
})

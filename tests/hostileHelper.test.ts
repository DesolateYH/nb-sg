import { describe, it, expect } from 'vitest'
import { mulberry32 } from './helpers/rng'
import { protoKey, typeConfusion } from './helpers/hostile'

describe('hostile 任意值（原型链/类型混淆 fuzz 数据）', () => {
  it('protoKey 只产出能毒害普通对象查表的键', () => {
    const r = mulberry32(3)
    const seen = new Set<string>()
    for (let i = 0; i < 100; i++) {
      const k = protoKey(r)
      expect(typeof k).toBe('string')
      expect(['__proto__', 'toString', 'constructor', 'hasOwnProperty', 'unknown_kind']).toContain(k)
      seen.add(k)
    }
    expect(seen.size).toBeGreaterThan(1)
  })

  it('typeConfusion 产出各种非正常类型且不抛', () => {
    const r = mulberry32(9)
    const kinds = new Set<string>()
    for (let i = 0; i < 200; i++) {
      const v = typeConfusion(r)
      kinds.add(v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v)
    }
    expect(kinds.has('object')).toBe(true)
    expect(kinds.size).toBeGreaterThanOrEqual(4)
  })

  it('同种子可重放', () => {
    const a = Array.from({ length: 10 }, protoKey.bind(null, mulberry32(42)))
    const b = Array.from({ length: 10 }, protoKey.bind(null, mulberry32(42)))
    expect(a).toEqual(b)
  })
})

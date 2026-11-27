import { describe, it, expect } from 'vitest'
import {
  GAZETTEER, gazetteerOf, gazetteerInRow, gazetteerLine,
} from '../shared/world/wuxia/provinceGazetteer'
import { PROVINCES } from '../shared/world/provinces'

describe('provinceGazetteer 九域方志', () => {
  it('九域方志由 PROVINCES 现派生，顺序与格位一致', () => {
    expect(GAZETTEER).toHaveLength(9)
    expect(GAZETTEER.map((e) => e.id)).toEqual(PROVINCES.map((p) => p.id))
    expect(GAZETTEER[4]).toMatchObject({ id: 'zhongzhou', name: '中州', col: 1, row: 1 })
  })

  it('共享表冻结到元素，对外一律返回副本', () => {
    expect(Object.isFrozen(GAZETTEER)).toBe(true)
    expect(GAZETTEER.every((e) => Object.isFrozen(e))).toBe(true)
    const a = gazetteerOf('zhongzhou')!
    const b = gazetteerOf('zhongzhou')!
    expect(a).not.toBe(b)
    a.name = '篡改'
    expect(GAZETTEER[4].name).toBe('中州')
  })

  it('未知 id / 原型链键 / 非字符串都查不到', () => {
    expect(gazetteerOf('__proto__')).toBeNull()
    expect(gazetteerOf('constructor')).toBeNull()
    expect(gazetteerOf(42)).toBeNull()
    expect(gazetteerOf(null)).toBeNull()
  })

  it('按行筛：越界 / 非整数返回空数组，合法行返回三座', () => {
    expect(gazetteerInRow(1)).toHaveLength(3)
    expect(gazetteerInRow(1).map((e) => e.id)).toEqual(['xichui', 'zhongzhou', 'donghai'])
    expect(gazetteerInRow(-1)).toEqual([])
    expect(gazetteerInRow(3)).toEqual([])
    expect(gazetteerInRow(1.5)).toEqual([])
  })

  it('方志一行含域名 / 地貌 / 势力；未知 id 返回空串', () => {
    expect(gazetteerLine('zhongzhou')).toBe('中州·平原（朝廷）')
    expect(gazetteerLine('nope')).toBe('')
  })
})

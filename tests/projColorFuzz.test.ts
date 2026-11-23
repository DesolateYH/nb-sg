import { describe, it, expect } from 'vitest'
import { projColorOf, PROJ_KINDS, PROJ_COLOR } from '../shared/proj'
import type { ProjKind } from '../shared/types'
import { forAll } from './helpers/forAll'
import { protoKey, typeConfusion } from './helpers/hostile'

describe('projColorOf 脏数据 fuzz', () => {
  it('原型链键一律兜白且返回 number', () => {
    const r = forAll(protoKey, (k) => {
      const c = projColorOf(k as ProjKind)
      return typeof c === 'number' && c === 0xffffff
    }, { seed: 1, runs: 300 })
    expect(r.ok, JSON.stringify(r.error)).toBe(true)
  })

  it('类型混淆输入不抛且返回 number', () => {
    const r = forAll(typeConfusion, (v) => typeof projColorOf(v as ProjKind) === 'number',
      { seed: 2, runs: 300 })
    expect(r.ok, JSON.stringify(r.error)).toBe(true)
  })

  it('每种已知 kind 返回表里的颜色，且表内颜色不重复', () => {
    for (const k of PROJ_KINDS) expect(projColorOf(k)).toBe(PROJ_COLOR[k])
    expect(new Set(Object.values(PROJ_COLOR)).size).toBe(PROJ_KINDS.length)
  })
})

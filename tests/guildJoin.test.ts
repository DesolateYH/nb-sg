import { describe, it, expect } from 'vitest'
import {
  CREATE_MIN_LEVEL, JOIN_MIN_LEVEL, CREATE_COST_WUZHU,
  createGuildCheck, joinGuildCheck, guildCreateHint, guildJoinHint,
} from '../shared/guildJoin'

describe('帮会创建/加入资格（guildJoin）', () => {
  it('门槛常量是 demo 自创的正整数', () => {
    expect(CREATE_MIN_LEVEL).toBe(20)
    expect(JOIN_MIN_LEVEL).toBe(10)
    expect(CREATE_COST_WUZHU).toBe(5000)
    expect(CREATE_MIN_LEVEL).toBeGreaterThan(JOIN_MIN_LEVEL)
  })

  it('等级与资金都刚达标可以创建，且成功时 reason 为空', () => {
    const r = createGuildCheck(20, 5000, false)
    expect(r.ok).toBe(true)
    expect(r.reason).toBe('')
  })

  it('等级不足 / 资金不足 / 已在帮分别给出可读原因，ok 为 false', () => {
    expect(createGuildCheck(19, 5000, false).ok).toBe(false)
    expect(createGuildCheck(19, 5000, false).reason).toContain('20')
    expect(createGuildCheck(20, 4999, false).ok).toBe(false)
    expect(createGuildCheck(20, 4999, false).reason).toContain('5000')
    expect(createGuildCheck(30, 99999, true).ok).toBe(false)
    expect(createGuildCheck(30, 99999, true).reason).toContain('帮会')
  })

  it('坏等级（小数 / NaN / Infinity / 负数）与坏资金一律拒绝，不抛错', () => {
    for (const lv of [19.9, NaN, Infinity, -Infinity, -5, 0]) {
      expect(createGuildCheck(lv, 99999, false).ok).toBe(false)
    }
    for (const w of [NaN, Infinity, 4999.5, 1e20, -1]) {
      expect(createGuildCheck(25, w, false).ok).toBe(false)
    }
    expect(() => createGuildCheck(NaN, NaN, false)).not.toThrow()
  })

  it('加入门槛 10 级：刚好可加入，9 级不行，已在帮不行', () => {
    expect(joinGuildCheck(10, false).ok).toBe(true)
    expect(joinGuildCheck(9, false).ok).toBe(false)
    expect(joinGuildCheck(25, true).ok).toBe(false)
    expect(() => joinGuildCheck(NaN, false)).not.toThrow()
    expect(joinGuildCheck(NaN, false).ok).toBe(false)
  })

  it('所有失败结果的 reason 非空、成功结果 reason 为空（UI 可直接显示）', () => {
    const cases = [
      createGuildCheck(1, 0, false),
      createGuildCheck(20, 5000, true),
      joinGuildCheck(1, false),
      joinGuildCheck(20, true),
    ]
    for (const c of cases) {
      expect(c.ok).toBe(false)
      expect(c.reason.length).toBeGreaterThan(0)
    }
    expect(createGuildCheck(20, 5000, false).reason).toBe('')
    expect(joinGuildCheck(10, false).reason).toBe('')
  })

  it('提示文案可读：可创建 / 可加入 / 给出下一步', () => {
    expect(guildCreateHint(20, 5000, false)).toContain('可创建')
    expect(guildCreateHint(19, 5000, false)).toContain('20')
    expect(guildJoinHint(10, false)).toContain('可加入')
    expect(guildJoinHint(9, false)).toContain('10')
    expect(guildJoinHint(20, true)).toContain('帮会')
  })
})

import { describe, expect, it } from 'vitest'
import { auditDuelTable, duelTeleportNotice, type DuelState } from '../shared/duel'

const st = (foeId: string): DuelState => ({ foeId, hp0: 10, remain: 5 })

describe('duel 变异硬化', () => {
  it('默认是对留下的人说对方的名字，不是对离场者说「你」', () => {
    expect(duelTeleportNotice('甲')).toBe('甲 传送离开，切磋结束')
    expect(duelTeleportNotice('甲', true)).toBe('你传送离开，切磋结束')
  })

  it('名字非字符串（或空串）退化成「有人」，合法字符串不被替换', () => {
    expect(duelTeleportNotice(42 as unknown as string)).toBe('有人 传送离开，切磋结束')
    expect(duelTeleportNotice('')).toBe('有人 传送离开，切磋结束')
  })

  it('双方互指的一对被计为 paired，整张表 ok', () => {
    expect(auditDuelTable([['p1', st('p2')], ['p2', st('p1')]])).toEqual({
      entries: 2,
      paired: 2,
      orphaned: 0,
      ok: true,
    })
  })

  it('自指条目是孤儿，不计为配对', () => {
    expect(auditDuelTable([['p1', st('p1')]])).toEqual({ entries: 1, paired: 0, orphaned: 1, ok: false })
  })

  it('对手不在表里的条目是孤儿，且不抛错', () => {
    expect(auditDuelTable([['p1', st('ghost')]])).toEqual({ entries: 1, paired: 0, orphaned: 1, ok: false })
  })

  it('空条目（null）是孤儿，且不抛错', () => {
    expect(auditDuelTable([['p1', null as unknown as DuelState]])).toEqual({
      entries: 1,
      paired: 0,
      orphaned: 1,
      ok: false,
    })
  })
})

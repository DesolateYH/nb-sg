import { describe, it, expect } from 'vitest'
import {
  evaluate, evaluateAll, CONDITION_KINDS, conditionText, isKnownKind, cleanCtx,
} from '../shared/dialogue/dialogueCondition'

const ctx = { level: 10, talks: 4, kills: 20, visited: 6, reputation: 30 }

describe('对话条件求值', () => {
  it('支持的判据种类涵盖数值与踏勘数', () => {
    for (const k of ['level', 'talks', 'kills', 'visited', 'reputation']) {
      expect(CONDITION_KINDS).toContain(k)
    }
  })

  it('evaluate 比较上下文数值与门槛', () => {
    expect(evaluate({ kind: 'level', op: '>=', value: 10 }, ctx)).toBe(true)
    expect(evaluate({ kind: 'level', op: '>=', value: 11 }, ctx)).toBe(false)
    expect(evaluate({ kind: 'talks', op: '<', value: 5 }, ctx)).toBe(true)
    expect(evaluate({ kind: 'kills', op: '==', value: 20 }, ctx)).toBe(true)
  })

  it('四种比较符都按预期工作', () => {
    expect(evaluate({ kind: 'level', op: '>=', value: 10 }, ctx)).toBe(true)
    expect(evaluate({ kind: 'level', op: '>', value: 10 }, ctx)).toBe(false)
    expect(evaluate({ kind: 'level', op: '<=', value: 10 }, ctx)).toBe(true)
    expect(evaluate({ kind: 'level', op: '==', value: 10 }, ctx)).toBe(true)
  })

  it('未知判据 / 未知比较符 / 坏门槛一律为假，不抛错', () => {
    expect(evaluate({ kind: 'nope', op: '>=', value: 1 }, ctx)).toBe(false)
    expect(evaluate({ kind: 'level', op: '!=', value: 1 } as any, ctx)).toBe(false)
    expect(evaluate({ kind: 'level', op: '>=', value: NaN }, ctx)).toBe(false)
    expect(evaluate({ kind: 'level', op: '>=', value: -1 }, ctx)).toBe(false)
    expect(evaluate({ kind: 'level', op: '>=', value: 1.5 }, ctx)).toBe(false)
    expect(evaluate({ kind: 'toString' as any, op: '>=', value: 1 }, ctx)).toBe(false)
  })

  it('cleanCtx 把坏数值归零，踏勘数取数组长度', () => {
    expect(cleanCtx({ level: NaN, talks: -1, kills: 1.5, visited: Infinity, reputation: null } as any))
      .toEqual({ level: 0, talks: 0, kills: 0, visited: 0, reputation: 0 })
    expect(cleanCtx({ ...ctx, visited: ['a', 'b'] as any }).visited).toBe(2)
  })

  it('evaluateAll 全部成立才为真，空条件表也为真', () => {
    expect(evaluateAll([], ctx)).toBe(true)
    expect(evaluateAll([
      { kind: 'level', op: '>=', value: 5 },
      { kind: 'talks', op: '>=', value: 3 },
    ], ctx)).toBe(true)
    expect(evaluateAll([
      { kind: 'level', op: '>=', value: 5 },
      { kind: 'talks', op: '>=', value: 9 },
    ], ctx)).toBe(false)
  })

  it('conditionText 与 isKnownKind 守门', () => {
    expect(isKnownKind('level')).toBe(true)
    expect(isKnownKind('toString')).toBe(false)
    expect(conditionText({ kind: 'level', op: '>=', value: 5 })).toContain('5')
    expect(conditionText({ kind: 'nope', op: '>=', value: 5 })).toBe('')
  })
})

import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  CODE_CHAIN, codeStep, answerStep, codeProgress, isCodeSolved, codeLine,
} from '../shared/jianghu/secretCode'

describe('暗号链', () => {
  it('每名 NPC 有两步暗号，字段齐全', () => {
    for (const p of NPC_PROFILES) {
      const chain = CODE_CHAIN[p.id]
      expect(chain.length).toBe(2)
      for (const step of chain) {
        expect(step.question.length).toBeGreaterThan(0)
        expect(step.answer.length).toBeGreaterThan(0)
      }
    }
  })

  it('codeStep 按步取，越界 / 坏索引给 null', () => {
    for (const p of NPC_PROFILES) {
      expect(codeStep(p.id, 0)).toEqual(CODE_CHAIN[p.id][0])
      expect(codeStep(p.id, -1)).toBeNull()
      expect(codeStep(p.id, 2)).toBeNull()
      expect(codeStep(p.id, 1.5)).toBeNull()
      expect(codeStep(p.id, NaN)).toBeNull()
    }
    expect(codeStep('nope', 0)).toBeNull()
    expect(codeStep('toString', 0)).toBeNull()
    expect(codeStep(42, 0)).toBeNull()
  })

  it('answerStep 只认正确答案（忽略首尾空白）', () => {
    const p = NPC_PROFILES[0].id
    const step = CODE_CHAIN[p][0]
    expect(answerStep(p, 0, `  ${step.answer}  `)).toBe(true)
    expect(answerStep(p, 0, '不对')).toBe(false)
    expect(answerStep(p, 0, 42)).toBe(false)
    expect(answerStep('nope', 0, step.answer)).toBe(false)
  })

  it('codeProgress 统计已答对步数，封顶在链长', () => {
    const p = NPC_PROFILES[0].id
    expect(codeProgress(p, [])).toBe(0)
    expect(codeProgress(p, [true, true])).toBe(2)
    expect(codeProgress(p, [true, true, true])).toBe(2)
    expect(codeProgress(p, [true])).toBe(1)
    expect(codeProgress('nope', [true, true])).toBe(0)
  })

  it('isCodeSolved 仅在全部答对时为真', () => {
    const p = NPC_PROFILES[0].id
    expect(isCodeSolved(p, [true, true])).toBe(true)
    expect(isCodeSolved(p, [true])).toBe(false)
    expect(isCodeSolved('nope', [true, true])).toBe(false)
  })

  it('codeLine 给出当前步的问题，未知给空串', () => {
    const p = NPC_PROFILES[0].id
    expect(codeLine(p, 0)).toContain(CODE_CHAIN[p][0].question)
    expect(codeLine('nope', 0)).toBe('')
  })
})

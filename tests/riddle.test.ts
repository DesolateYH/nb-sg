import { describe, it, expect } from 'vitest'
import { riddleOf, answerRiddle, nextRiddle, RIDDLES } from '../shared/world/riddle'

describe('riddle — 与地标天气挂钩的谜语', () => {
  it('数条谜语，各有谜面与答案', () => {
    expect(RIDDLES.length).toBeGreaterThan(0)
    for (const r of RIDDLES) {
      expect(r.question.length).toBeGreaterThan(0)
      expect(r.answer.length).toBeGreaterThan(0)
    }
  })

  it('答对给奖励文案，答错给提示', () => {
    const r = RIDDLES[0]
    const ok = answerRiddle(r.id, r.answer)
    expect(ok.ok).toBe(true)
    expect(ok.text.length).toBeGreaterThan(0)
    const no = answerRiddle(r.id, 'nope')
    expect(no.ok).toBe(false)
    expect(no.text.length).toBeGreaterThan(0)
    expect(answerRiddle(r.id, `  ${r.answer}  `).ok).toBe(true)
  })

  it('提示指向未解谜语，全解返回空串', () => {
    const ids = RIDDLES.map((r) => r.id)
    expect(nextRiddle([]).length).toBeGreaterThan(0)
    expect(nextRiddle(ids)).toBe('')
    expect(nextRiddle(null as never).length).toBeGreaterThan(0)
  })

  it('未知 id / 原型键 / 非字符串答案安全处理', () => {
    expect(riddleOf('nope')).toBeNull()
    expect(riddleOf('toString')).toBeNull()
    expect(answerRiddle('nope', 'x').ok).toBe(false)
    expect(answerRiddle('toString', 'x').text).toBe('')
    expect(answerRiddle(RIDDLES[0].id, null as never).ok).toBe(false)
  })
})

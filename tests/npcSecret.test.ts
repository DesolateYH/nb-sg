import { describe, it, expect } from 'vitest'
import { secretQuestion, trySecret, SECRET_NPCS } from '../shared/world/npcSecret'

describe('npcSecret — NPC 暗号问答', () => {
  it('三名 NPC 各有暗号问题', () => {
    for (const id of SECRET_NPCS) expect(secretQuestion(id).length).toBeGreaterThan(0)
  })

  it('答对解锁、答错给出提示且不算解锁', () => {
    const ok = trySecret('huolang', '竹有节')
    expect(ok.ok).toBe(true)
    expect(ok.text.length).toBeGreaterThan(0)
    const no = trySecret('huolang', 'nope')
    expect(no.ok).toBe(false)
    expect(no.text.length).toBeGreaterThan(0)
  })

  it('暗号答案大小写/空白容错', () => {
    expect(trySecret('huolang', '  竹有节  ').ok).toBe(true)
    expect(trySecret('tiejiang', '  赤铁  ').ok).toBe(true)
    expect(trySecret('xuanshangpai', '守').ok).toBe(true)
  })

  it('未知 NPC / 原型键 / 非字符串答案安全处理', () => {
    expect(secretQuestion('nope')).toBe('')
    expect(secretQuestion('toString')).toBe('')
    expect(trySecret('nope', '竹有节').ok).toBe(false)
    expect(trySecret('toString', '竹有节').text).toBe('')
    expect(trySecret('huolang', null as never).ok).toBe(false)
  })
})

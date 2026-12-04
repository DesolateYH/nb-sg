import { describe, expect, it } from 'vitest'
import { isEmptyChatFrame, parseClientMsg, sanitizeChat } from '../shared/protocol'
import { STOCK } from '../shared/npc'

const cmdOf = (raw: string): unknown => {
  const m = parseClientMsg(raw) as unknown as { inputs?: { cmd?: unknown }[] } | null
  return m?.inputs?.[0]?.cmd ?? null
}
const inputFrame = (cmd: unknown) => JSON.stringify({ t: 'input', inputs: [{ seq: 1, cmd }] })
const surrogate = (c: number) => String.fromCharCode(c)

describe('protocol 变异硬化：空聊天帧判定、代理项边界、买卖数量区间与指令数值守卫', () => {
  it('清洗后为空的聊天帧判为空帧', () => {
    expect(isEmptyChatFrame(JSON.stringify({ t: 'chat', text: '   ' }))).toBe(true)
  })

  it('非聊天帧、非字符串文本与有内容的聊天帧都不算空帧', () => {
    expect(isEmptyChatFrame(JSON.stringify({ t: 'move', text: '   ' }))).toBe(false)
    expect(isEmptyChatFrame(JSON.stringify({ t: 'chat', text: 5 }))).toBe(false)
    expect(isEmptyChatFrame(JSON.stringify({ t: 'chat', text: 'hi' }))).toBe(false)
  })

  it('非对象 JSON（数字、null、数组）与坏 JSON 都不算空聊天帧', () => {
    for (const raw of ['5', 'null', '[]', '{bad']) expect(isEmptyChatFrame(raw)).toBe(false)
  })

  it('孤立的代理项（0xD800、0xDBFF、0xDC00、0xDFFF）无论在哪都丢弃', () => {
    for (const c of [0xd800, 0xdbff, 0xdc00, 0xdfff]) {
      expect(sanitizeChat('a' + surrogate(c) + 'b')).toBe('ab')
    }
  })

  it('成对的代理项（emoji）原样保留，高位后面跟非代理项时高位丢弃', () => {
    expect(sanitizeChat(surrogate(0xd83d) + surrogate(0xdc00))).toBe(surrogate(0xd83d) + surrogate(0xdc00))
    expect(sanitizeChat(surrogate(0xd83d) + surrogate(0xdfff))).toBe(surrogate(0xd83d) + surrogate(0xdfff))
    expect(sanitizeChat(surrogate(0xd83d) + 'a')).toBe('a')
  })

  it('买入数量区间为 1~99，整数之外与越界都拒绝', () => {
    const item = Object.keys(STOCK)[0]
    const buy = (count: number) => parseClientMsg(JSON.stringify({ t: 'shopBuy', itemId: item, count }))
    expect(buy(1)).not.toBeNull()
    expect(buy(99)).not.toBeNull()
    expect(buy(0)).toBeNull()
    expect(buy(100)).toBeNull()
    expect(buy(1.5)).toBeNull()
  })

  it('移动坐标必须是有限数字：字符串与无穷大都拒收', () => {
    expect(cmdOf('{"t":"input","inputs":[{"seq":1,"cmd":{"type":"moveTo","x":1500,"y":1200}}]}')).not.toBeNull()
    expect(cmdOf('{"t":"input","inputs":[{"seq":1,"cmd":{"type":"moveTo","x":1e400,"y":1200}}]}')).toBeNull()
    expect(cmdOf('{"t":"input","inputs":[{"seq":1,"cmd":{"type":"moveTo","x":"1500","y":1200}}]}')).toBeNull()
  })

  it('攻击目标 id 长度上限 64 字符（64 可用，65 拒收）', () => {
    expect(cmdOf(inputFrame({ type: 'attackTarget', id: 'a'.repeat(64) }))).not.toBeNull()
    expect(cmdOf(inputFrame({ type: 'attackTarget', id: 'a'.repeat(65) }))).toBeNull()
  })
})

import { describe, expect, it } from 'vitest'
import { isEmptyChatFrame, parseClientMsg, sanitizeChat } from '../shared/protocol'
import { STOCK } from '../shared/npc'
import { MAX_INPUT_SEQ } from '../shared/constants'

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

describe('protocol 变异硬化：指令自动锁定目标、输入帧边界与顶层形状', () => {
  it('施法的自动锁定目标在 64 字符内保留，且只给一半坐标时仍带上目标', () => {
    expect(cmdOf(inputFrame({ type: 'cast', slot: 0, targetId: 'a'.repeat(64) }))).toStrictEqual({
      type: 'cast', slot: 0, targetId: 'a'.repeat(64),
    })
    expect(cmdOf(inputFrame({ type: 'cast', slot: 0, targetId: 'mob-1' }))).toStrictEqual({
      type: 'cast', slot: 0, targetId: 'mob-1',
    })
  })

  it('施法不带目标也不带坐标时，结果里不出现 targetId 字段', () => {
    expect(cmdOf(inputFrame({ type: 'cast', slot: 0 }))).toStrictEqual({ type: 'cast', slot: 0 })
    expect(cmdOf(inputFrame({ type: 'cast', slot: 0, x: 1, y: 2 }))).toStrictEqual({
      type: 'cast', slot: 0, x: 1, y: 2,
    })
  })

  it('输入帧里的 null 子步按非法帧拒收，不抛错', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'input', inputs: [null] }))).toBeNull()
  })

  it('输入序号上界为 MAX_INPUT_SEQ（不含），上界前一个可用', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'input', inputs: [{ seq: MAX_INPUT_SEQ, cmd: null }] }))).toBeNull()
    expect(parseClientMsg(JSON.stringify({ t: 'input', inputs: [{ seq: MAX_INPUT_SEQ - 1, cmd: null }] }))).not.toBeNull()
  })

  it('顶层为 null、数字或数组的文本都返回 null，不抛错', () => {
    for (const raw of ['null', '5', '[]']) expect(parseClientMsg(raw)).toBeNull()
  })

  it('一条输入消息恰好 60 个子步（上限）仍然合法', () => {
    const inputs = Array.from({ length: 60 }, (_, i) => ({ seq: i + 1, cmd: null }))
    expect(parseClientMsg(JSON.stringify({ t: 'input', inputs }))).not.toBeNull()
  })

  it('入场版本号只接受正整数：0、小数不当作版本号', () => {
    const join = (ver: unknown) => parseClientMsg(JSON.stringify({ t: 'join', nickname: 'tester', cls: 'jianshi', ver })) as unknown as Record<string, unknown>
    expect('ver' in join(0)).toBe(false)
    expect('ver' in join(1.5)).toBe(false)
    expect(join(2).ver).toBe(2)
  })

  it('入场令牌 64 字符内保留，空串不带入', () => {
    const join = (token: string) => parseClientMsg(JSON.stringify({ t: 'join', nickname: 'tester', cls: 'jianshi', token })) as unknown as Record<string, unknown>
    expect(join('x'.repeat(64)).token).toBe('x'.repeat(64))
    expect('token' in join('')).toBe(false)
  })

  it('拾取目标 id：64 字符可用，65 字符、空串、非字符串都拒收', () => {
    const pick = (dropId: unknown) => parseClientMsg(JSON.stringify({ t: 'pickup', dropId }))
    expect(pick('d'.repeat(64))).not.toBeNull()
    expect(pick('d'.repeat(65))).toBeNull()
    expect(pick('')).toBeNull()
    expect(pick(5)).toBeNull()
  })

  it('使用道具的槽位 0 合法', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'useItem', slot: 0 }))).not.toBeNull()
  })

  it('卖出的槽位与数量合法时保留，不因守卫取反而被拒', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'shopSell', slot: 0, count: 1 }))).not.toBeNull()
  })
})

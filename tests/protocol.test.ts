import { describe, it, expect } from 'vitest'
import { parseClientMsg, validNickname, sanitizeChat } from '../shared/protocol'
import { CHAT_MAX_LEN } from '../shared/constants'

describe('validNickname', () => {
  it('接受中文、字母、数字、下划线，1~12 字', () => {
    expect(validNickname('赵子龙')).toBe(true)
    expect(validNickname('Zhao_Yun99')).toBe(true)
    expect(validNickname('甲')).toBe(true)
    expect(validNickname('十二个字十二个字十二个字')).toBe(true) // 恰好 12 字，边界
  })

  it('拒绝空、超长、含特殊字符、非字符串', () => {
    expect(validNickname('')).toBe(false)
    expect(validNickname('十三个字十三个字十三个字十')).toBe(false) // 13 字，超一位
    expect(validNickname('<script>')).toBe(false)
    expect(validNickname('赵 云')).toBe(false)
    expect(validNickname(123)).toBe(false)
    expect(validNickname(null)).toBe(false)
  })
})

describe('sanitizeChat', () => {
  it('超长截断到上限', () => {
    expect(sanitizeChat('啊'.repeat(200))).toHaveLength(CHAT_MAX_LEN)
  })

  it('去掉首尾空白、控制字符替换为空格并折叠连续空白', () => {
    expect(sanitizeChat('  你好\n\t ')).toBe('你好')
    expect(sanitizeChat('a  b')).toBe('a b')
    expect(sanitizeChat('a b')).toBe('a b')
  })
})

describe('parseClientMsg', () => {
  it('解析合法的 join', () => {
    const m = parseClientMsg(JSON.stringify({ t: 'join', nickname: '赵云', cls: 'jianshi' }))
    expect(m).toEqual({ t: 'join', nickname: '赵云', cls: 'jianshi' })
  })

  it('join 带 token 时保留 token', () => {
    const m = parseClientMsg(JSON.stringify({ t: 'join', nickname: '赵云', cls: 'jianshi', token: 'abc' }))
    expect(m).toMatchObject({ t: 'join', token: 'abc' })
  })

  it('join 的职业非法则拒绝', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'join', nickname: '赵云', cls: 'youxia' }))).toBeNull()
  })

  it('join 的昵称非法则拒绝', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'join', nickname: '', cls: 'jianshi' }))).toBeNull()
  })

  it('解析合法的 input', () => {
    const raw = JSON.stringify({
      t: 'input',
      inputs: [{ seq: 1, left: false, right: true, jump: false, attack: false, skill: false }],
    })
    const m = parseClientMsg(raw)
    expect(m).toMatchObject({ t: 'input' })
    if (m?.t === 'input') {
      expect(m.inputs).toHaveLength(1)
      expect(m.inputs[0].seq).toBe(1)
      expect(m.inputs[0].right).toBe(true)
    }
  })

  it('input 字段类型不对则拒绝', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'input', inputs: [{ seq: 'x', left: 1 }] }))).toBeNull()
    expect(parseClientMsg(JSON.stringify({ t: 'input', inputs: 'nope' }))).toBeNull()
  })

  it('input 批量超过 60 条则拒绝', () => {
    const one = { seq: 1, left: false, right: false, jump: false, attack: false, skill: false }
    expect(parseClientMsg(JSON.stringify({ t: 'input', inputs: Array(61).fill(one) }))).toBeNull()
  })

  it('解析 chat / pickup / useItem', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'chat', text: '  你好  ' })))
      .toEqual({ t: 'chat', text: '你好' })
    expect(parseClientMsg(JSON.stringify({ t: 'pickup', dropId: 'd1' })))
      .toEqual({ t: 'pickup', dropId: 'd1' })
    expect(parseClientMsg(JSON.stringify({ t: 'useItem', slot: 3 })))
      .toEqual({ t: 'useItem', slot: 3 })
  })

  it('useItem 槽位越界或非整数则拒绝', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'useItem', slot: -1 }))).toBeNull()
    expect(parseClientMsg(JSON.stringify({ t: 'useItem', slot: 8 }))).toBeNull()
    expect(parseClientMsg(JSON.stringify({ t: 'useItem', slot: 1.5 }))).toBeNull()
  })

  it('空聊天、坏 JSON、未知类型、非对象一律拒绝', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'chat', text: '   ' }))).toBeNull()
    expect(parseClientMsg('{oops')).toBeNull()
    expect(parseClientMsg(JSON.stringify({ t: 'hack' }))).toBeNull()
    expect(parseClientMsg(JSON.stringify([1, 2, 3]))).toBeNull()
    expect(parseClientMsg(JSON.stringify('str'))).toBeNull()
  })
})

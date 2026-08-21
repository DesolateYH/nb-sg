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
    // 'tianweihuanling' 是官方的**转职**职业，不是可创建的基础职业。
    // 这里以前拿 'youxia' 当反例，游侠实现之后它合法了
    expect(parseClientMsg(JSON.stringify({ t: 'join', nickname: '赵云', cls: 'tianweihuanling' }))).toBeNull()
  })

  it('join 的昵称非法则拒绝', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'join', nickname: '', cls: 'jianshi' }))).toBeNull()
  })

  it('解析合法的 input', () => {
    const raw = JSON.stringify({
      t: 'input',
      inputs: [{ seq: 1, cmd: { type: 'moveTo', x: 1500, y: 1200 } }],
    })
    const m = parseClientMsg(raw)
    expect(m).toMatchObject({ t: 'input' })
    if (m?.t === 'input') {
      expect(m.inputs).toHaveLength(1)
      expect(m.inputs[0].seq).toBe(1)
      expect(m.inputs[0].cmd).toEqual({ type: 'moveTo', x: 1500, y: 1200 })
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

describe('parseClientMsg 的 input 命令校验', () => {
  const wrap = (inputs: unknown) => JSON.stringify({ t: 'input', inputs })

  it('cmd 为 null 的子步是合法的（绝大多数子步都是这样）', () => {
    const m = parseClientMsg(wrap([{ seq: 0, cmd: null }]))
    expect(m).toEqual({ t: 'input', inputs: [{ seq: 0, cmd: null }] })
  })

  it('缺 cmd 字段视为 null', () => {
    const m = parseClientMsg(wrap([{ seq: 3 }]))
    expect(m).toEqual({ t: 'input', inputs: [{ seq: 3, cmd: null }] })
  })

  it('moveTo 必须带两个有限数', () => {
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'moveTo', x: 12, y: 34 } }])))
      .toEqual({ t: 'input', inputs: [{ seq: 0, cmd: { type: 'moveTo', x: 12, y: 34 } }] })
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'moveTo', x: 12 } }]))).toBeNull()
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'moveTo', x: 'a', y: 1 } }]))).toBeNull()
  })

  it('拒绝 NaN 与 Infinity —— 它们会把寻路和位置一起毒掉', () => {
    for (const bad of ['NaN', 'Infinity', '-Infinity']) {
      const raw = `{"t":"input","inputs":[{"seq":0,"cmd":{"type":"moveTo","x":${bad},"y":0}}]}`
      // JSON.parse 本身就拒绝这三个字面量，等于双重保险
      expect(parseClientMsg(raw)).toBeNull()
    }
    // 走得通 JSON 的那条路：字符串数字也必须拒
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'moveTo', x: '1e999', y: 0 } }]))).toBeNull()
  })

  it('attackTarget 的 id 必须是长度 1..64 的字符串', () => {
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'attackTarget', id: 'm1' } }])))
      .toEqual({ t: 'input', inputs: [{ seq: 0, cmd: { type: 'attackTarget', id: 'm1' } }] })
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'attackTarget', id: '' } }]))).toBeNull()
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'attackTarget', id: 'x'.repeat(65) } }]))).toBeNull()
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'attackTarget' } }]))).toBeNull()
  })

  it('cast 可以不带落点，带了就必须是两个数', () => {
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'cast' } }])))
      .toEqual({ t: 'input', inputs: [{ seq: 0, cmd: { type: 'cast' } }] })
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'cast', x: 5, y: 6 } }])))
      .toEqual({ t: 'input', inputs: [{ seq: 0, cmd: { type: 'cast', x: 5, y: 6 } }] })
    // 只给一半：当作不带落点处理，不算非法
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'cast', x: 5 } }])))
      .toEqual({ t: 'input', inputs: [{ seq: 0, cmd: { type: 'cast' } }] })
  })

  it('stop 不带任何参数', () => {
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'stop' } }])))
      .toEqual({ t: 'input', inputs: [{ seq: 0, cmd: { type: 'stop' } }] })
  })

  it('未知命令类型整条消息作废', () => {
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'jump' } }]))).toBeNull()
    expect(parseClientMsg(wrap([{ seq: 0, cmd: 'moveTo' }]))).toBeNull()
  })

  it('seq 必须是非负整数', () => {
    expect(parseClientMsg(wrap([{ seq: -1, cmd: null }]))).toBeNull()
    expect(parseClientMsg(wrap([{ seq: 1.5, cmd: null }]))).toBeNull()
  })

  it('单条消息里的输入条数上限仍然生效', () => {
    const many = Array.from({ length: 61 }, (_, i) => ({ seq: i, cmd: null }))
    expect(parseClientMsg(wrap(many))).toBeNull()
    expect(parseClientMsg(wrap([]))).toBeNull()
  })
})

describe('moveDir 命令校验', () => {
  const wrap = (cmd: unknown) =>
    parseClientMsg(JSON.stringify({ t: 'input', inputs: [{ seq: 0, cmd }] }))

  it('0..255 的整数收下', () => {
    for (const dir of [0, 1, 128, 254, 255]) {
      expect(wrap({ type: 'moveDir', dir })).toEqual({
        t: 'input', inputs: [{ seq: 0, cmd: { type: 'moveDir', dir } }],
      })
    }
  })

  it('非整数一律拒 —— 浮点方向会让两端的 cos/sin 对不上', () => {
    for (const dir of [1.5, 0.1, 127.9999]) {
      expect(wrap({ type: 'moveDir', dir })).toBeNull()
    }
  })

  it('越界一律拒 —— dirVector 会算出不在单位圆上的向量', () => {
    for (const dir of [-1, -128, 256, 1000]) {
      expect(wrap({ type: 'moveDir', dir })).toBeNull()
    }
  })

  it('NaN / Infinity / 字符串 / null / 对象 / 缺字段一律拒', () => {
    for (const dir of [NaN, Infinity, -Infinity, '3', '', null, undefined, {}, []]) {
      expect(wrap({ type: 'moveDir', dir })).toBeNull()
    }
    expect(wrap({ type: 'moveDir' })).toBeNull()
  })
})

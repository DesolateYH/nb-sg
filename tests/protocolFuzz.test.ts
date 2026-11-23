import { describe, it, expect } from 'vitest'
import { parseClientMsg } from '../shared/protocol'
import { forAll } from './helpers/forAll'
import { protoKey, typeConfusion } from './helpers/hostile'
import { mulberry32, type Rng } from './helpers/rng'
import { PROTOCOL_VERSION } from '../shared/protocol'

const junk = (r: Rng): string => {
  const k = protoKey(r)
  return r.pick([
    '', '{', 'null', '[]', '123', '"text"',
    `{"t":"${k}"}`,
    `{"t":"join","nickname":${JSON.stringify(k)},"cls":"jianshi"}`,
    `{"t":"input","inputs":[${JSON.stringify(typeConfusion(r))}]}`,
    `{"t":"chat","text":${JSON.stringify(k)}}`,
  ])
}

describe('parseClientMsg 脏帧 fuzz', () => {
  it('任意 junk 字符串不抛，返回 null 或带合法 t 的消息', () => {
    const res = forAll(junk, (s) => {
      const m = parseClientMsg(s)
      return m === null || (typeof m === 'object' && typeof m.t === 'string')
    }, { seed: 41, runs: 500 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })

  it('非对象 JSON 一律 null', () => {
    for (const s of ['null', '[]', '123', '"x"', 'true']) expect(parseClientMsg(s)).toBeNull()
  })

  it('合法 join 能被解析，坏 ver 不当成整条非法', () => {
    const good = JSON.stringify({ t: 'join', nickname: '赵子龙', cls: 'jianshi', ver: PROTOCOL_VERSION })
    expect(parseClientMsg(good)).toMatchObject({ t: 'join', cls: 'jianshi' })
    expect(parseClientMsg(good.replace(`"ver":${PROTOCOL_VERSION}`, '"ver":"bad"')))
      .toMatchObject({ t: 'join', cls: 'jianshi' })
  })

  it('空 inputs / 超长 inputs 被拒', () => {
    expect(parseClientMsg(JSON.stringify({ t: 'input', inputs: [] }))).toBeNull()
    expect(parseClientMsg(JSON.stringify({ t: 'input', inputs: Array(101).fill({ seq: 1, cmd: null }) }))).toBeNull()
  })
})

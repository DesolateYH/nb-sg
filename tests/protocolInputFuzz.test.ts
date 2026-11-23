import { describe, it, expect } from 'vitest'
import { parseClientMsg } from '../shared/protocol'
import { MAX_INPUT_SEQ } from '../shared/constants'
import { forAll } from './helpers/forAll'
import { typeConfusion } from './helpers/hostile'
import { mulberry32, type Rng } from './helpers/rng'

const inputMsg = (seq: unknown, cmd: unknown = null) =>
  JSON.stringify({ t: 'input', inputs: [{ seq, cmd }] })

describe('parseInput 脏子步 fuzz', () => {
  it('seq 上界哨兵：MAX_INPUT_SEQ-1 收、MAX_INPUT_SEQ 与 1e308 拒', () => {
    // AQ 把上界从 MAX_SAFE_INTEGER 降到 MAX_INPUT_SEQ（1e9），
    // 避免接近安全整数上界的合法 seq 把 lastSeqAccepted 顶格砖死连接。
    const ok = parseClientMsg(inputMsg(MAX_INPUT_SEQ - 1))
    expect(ok).toMatchObject({ t: 'input' })
    expect(parseClientMsg(inputMsg(MAX_INPUT_SEQ))).toBeNull()
    expect(parseClientMsg(inputMsg(1e308))).toBeNull()
  })

  it('负数/小数/非数字 seq 被拒，空 cmd 归一为 null', () => {
    for (const v of [-1, 1.5, NaN, '1', null]) expect(parseClientMsg(inputMsg(v))).toBeNull()
    expect(parseClientMsg(inputMsg(1, null))).toMatchObject({ inputs: [{ seq: 1, cmd: null }] })
    const noCmd = JSON.stringify({ t: 'input', inputs: [{ seq: 1 }] })
    expect(parseClientMsg(noCmd)).toMatchObject({ inputs: [{ seq: 1, cmd: null }] })
  })

  it('任意脏 cmd 不抛，返回 null 或合法 Input', () => {
    const arb = (r: Rng) => ({ seq: r.pick([0, 1, 42, Number.MAX_SAFE_INTEGER - 1, -1, 1.5]), cmd: typeConfusion(r) })
    const res = forAll(arb, ({ seq, cmd }) => {
      const m = parseClientMsg(inputMsg(seq, cmd))
      if (m === null) return true
      if (m.t !== 'input') return false
      return m.inputs.every((i) => Number.isSafeInteger(i.seq) && i.seq >= 0)
    }, { seed: 101, runs: 400 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })

  it('原型链键作为 cmd 不毒害解析', () => {
    for (const k of ['__proto__', 'toString', 'constructor']) {
      const m = parseClientMsg(inputMsg(1, k))
      expect(m === null || m.t === 'input').toBe(true)
    }
  })
})

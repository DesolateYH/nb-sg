import { describe, it, expect } from 'vitest'
import {
  CLIENT_MSG_TYPES,
  FUZZ_CATEGORIES,
  MAX_BOUNDARY_NEST_DEPTH,
  MAX_BOUNDARY_RAW_CHARS,
  checkFrame,
  deepNestFrame,
  emptyBatchFrame,
  generateBoundaryCases,
  generateFuzzCases,
  hugeFrameFrame,
  isKnownClientType,
  isSafeParseResult,
  nonFiniteFrame,
  normalizeFuzzSeed,
  prototypePollutionProbe,
  runBoundarySuite,
  runFuzzSuite,
  type FuzzCase,
} from '../shared/protocolFuzzGen'
import { parseClientMsg } from '../shared/protocol'
import { MAX_INPUT_SEQ, INVENTORY_SLOTS, MAX_SKILL_SLOTS } from '../shared/constants'
import { forAll } from './helpers/forAll'
import { PROTO_KEYS, typeConfusion } from './helpers/hostile'
import { mulberry32 } from './helpers/rng'

describe('protocolFuzzGen — 畸形报文确定性生成 + 解析器行为检查', () => {
  it('同 seed/count 生成逐帧相同，不同 seed 不同，count 被夹取', () => {
    const a = generateFuzzCases(20261126, 120)
    const b = generateFuzzCases(20261126, 120)
    expect(a).toEqual(b)
    expect(generateFuzzCases(20261127, 120)).not.toEqual(a)
    expect(generateFuzzCases(7, -5)).toEqual([])
    expect(generateFuzzCases(7, 1e9).length).toBeLessThanOrEqual(2000)
  })

  it('每帧都是字符串、id 唯一、覆盖五类畸形、期望值全为拒帧', () => {
    const cases = generateFuzzCases(99, 100)
    expect(cases.length).toBe(100)
    expect(new Set(cases.map((c) => c.id)).size).toBe(100)
    expect(cases.every((c) => typeof c.raw === 'string')).toBe(true)
    expect(new Set(cases.map((c) => c.category))).toEqual(new Set(FUZZ_CATEGORIES))
    expect(cases.every((c) => c.expectNull === true)).toBe(true)
  })

  it('生成器用现有 hostile 原型键池：每类原型键都能造出帧', () => {
    const all = generateFuzzCases(4242, 500).filter((c) => c.category === 'proto-key')
    const raw = all.map((c) => c.raw).join('|')
    for (const k of PROTO_KEYS) expect(raw).toContain(k)
  })

  it('已知消息类型表带守门，未知/原型键一律不认', () => {
    expect(CLIENT_MSG_TYPES).toContain('chat')
    expect(CLIENT_MSG_TYPES).toContain('input')
    expect(CLIENT_MSG_TYPES).toContain('duelLeave')
    expect(isKnownClientType('chat')).toBe(true)
    for (const k of [...PROTO_KEYS, 'toString', 'unknown']) expect(isKnownClientType(k)).toBe(false)
    expect(isKnownClientType(null)).toBe(false)
    expect(isKnownClientType(1)).toBe(false)
  })

  it('isSafeParseResult 接受 null 与合法消息，拒绝形状脏的结果', () => {
    const good = parseClientMsg(JSON.stringify({ t: 'chat', text: 'hi' }))
    expect(isSafeParseResult(null)).toBe(true)
    expect(isSafeParseResult(good)).toBe(true)
    for (const bad of [42, 'x', [], {}, { t: '__proto__' }, { t: 'chat', text: 'hi', f: () => 1 }]) {
      expect(isSafeParseResult(bad)).toBe(false)
    }
  })

  it('集成检查器：真实解析产物的深层命令夹带函数/符号时必须判脏', () => {
    // 用真实 parseClientMsg 产出 input 帧（它确实会产出嵌套的 inputs[].cmd 对象），
    // 再往深层命令里塞一个函数/符号 —— 顶层扫描看不见，必须递归才拦得住。
    const parsed = parseClientMsg(JSON.stringify({ t: 'input', inputs: [{ seq: 1, cmd: { type: 'moveTo', x: 1, y: 2 } }] }))
    expect(parsed).not.toBeNull()
    const msg = parsed as unknown as { inputs: { cmd: Record<string, unknown> }[] }
    msg.inputs[0]!.cmd.evil = () => 1
    expect(isSafeParseResult(parsed)).toBe(false)
    delete msg.inputs[0]!.cmd.evil
    msg.inputs[0]!.cmd.evil = Symbol('x')
    expect(isSafeParseResult(parsed)).toBe(false)
  })

  it('整批 fuzz：解析不抛、结果安全、期望拒帧不被意外接受', () => {
    const summary = runFuzzSuite(314159, 400)
    expect(summary.seed >>> 0).toBe(314159)
    expect(summary.total).toBe(400)
    expect(summary.throws).toBe(0)
    expect(summary.violations).toEqual([])
    expect(summary.rejected + summary.accepted).toBe(summary.total)
    expect(Object.values(summary.categories).reduce((a, b) => a + b, 0)).toBe(summary.total)
  })

  it('五类各取一手：截断/原型键/超界/错类型/错形状都真实被拒', () => {
    const byCat = new Map<FuzzCase['category'], FuzzCase[]>()
    for (const c of generateFuzzCases(271828, 200)) {
      const arr = byCat.get(c.category) ?? []
      arr.push(c)
      byCat.set(c.category, arr)
    }
    for (const [, list] of byCat) {
      for (const c of list.slice(0, 10)) {
        const r = checkFrame(c)
        expect(r.threw, c.raw).toBe(false)
        expect(r.safe, c.raw).toBe(true)
        expect(r.accepted, c.raw).toBe(false)
        expect(r.unexpectedAccept, c.raw).toBe(false)
      }
    }
  })

  it('哨兵边界：seq/slot 上界、原型键 id、截断 JSON 都判非法', () => {
    const frames = [
      JSON.stringify({ t: 'input', inputs: [{ seq: MAX_INPUT_SEQ, cmd: null }] }),
      JSON.stringify({ t: 'useItem', slot: INVENTORY_SLOTS }),
      JSON.stringify({ t: 'input', inputs: [{ seq: 1, cmd: { type: 'cast', slot: MAX_SKILL_SLOTS } }] }),
      JSON.stringify({ t: 'shopBuy', itemId: 'toString', count: 1 }),
      JSON.stringify({ t: 'travel', to: 'constructor' }),
      '{"t":"chat","text":"hi',
    ]
    for (const raw of frames) {
      expect(parseClientMsg(raw), raw).toBeNull()
      expect(checkFrame({ id: 'edge', category: 'wrong-shape', raw, expectNull: true }).accepted, raw).toBe(false)
    }
  })

  it('原型污染探针：带自有 __proto__ 的帧不污染 Object.prototype', () => {
    const probe = prototypePollutionProbe()
    expect(probe.polluted).toBe(false)
    expect(probe.raw).toContain('__proto__')
  })

  it('复用 helper 的 fuzz：任意脏值喂给 isSafeParseResult 都不抛且返回布尔', () => {
    const arb = (r: ReturnType<typeof mulberry32>) => typeConfusion(r)
    const res = forAll(arb, (v) => typeof isSafeParseResult(v) === 'boolean', { seed: 17, runs: 300 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })

  it('极端 seed 归一化：NaN/Infinity/超大/负数都折进 uint32，生成器不崩', () => {
    expect(normalizeFuzzSeed(7)).toBe(7)
    expect(normalizeFuzzSeed(-1)).toBe(4294967295)
    for (const s of [NaN, Infinity, -Infinity]) expect(normalizeFuzzSeed(s)).toBe(0)
    for (const s of [1e308, -1e308, 2 ** 32 + 5, -(2 ** 31)]) {
      const n = normalizeFuzzSeed(s)
      expect(Number.isInteger(n)).toBe(true)
      expect(n).toBeGreaterThanOrEqual(0)
      expect(n).toBeLessThan(2 ** 32)
    }
  })

  it('深嵌套与超大帧被夹到上限：不再因 JSON.stringify 栈溢出或内存爆炸', () => {
    for (const d of [1e6, 1e308, NaN, Infinity, -5, 0]) {
      const raw = deepNestFrame(d)
      expect(raw.length).toBeLessThanOrEqual(MAX_BOUNDARY_RAW_CHARS)
      expect(() => JSON.parse(raw)).not.toThrow()
    }
    for (const n of [1e9, 1e308, NaN, Infinity, -5]) {
      const raw = hugeFrameFrame(n)
      expect(raw.length).toBeLessThanOrEqual(MAX_BOUNDARY_RAW_CHARS)
      expect(() => JSON.parse(raw)).not.toThrow()
    }
    expect(deepNestFrame(1e6)).toEqual(deepNestFrame(MAX_BOUNDARY_NEST_DEPTH))
    expect(hugeFrameFrame(1e9)).toEqual(hugeFrameFrame(MAX_BOUNDARY_RAW_CHARS))
  })

  it('四类边界帧逐条判非法，喂给检查器不抛也不放错', () => {
    const raws = [
      deepNestFrame(999), hugeFrameFrame(9999), emptyBatchFrame(),
      nonFiniteFrame(0), nonFiniteFrame(1), nonFiniteFrame(2),
      nonFiniteFrame(3), nonFiniteFrame(4),
    ]
    for (const raw of raws) {
      expect(parseClientMsg(raw), raw).toBeNull()
      const r = checkFrame({ id: 'boundary', category: 'oversize', raw, expectNull: true })
      expect(r.threw, raw).toBe(false)
      expect(r.safe, raw).toBe(true)
      expect(r.accepted, raw).toBe(false)
      expect(r.unexpectedAccept, raw).toBe(false)
    }
  })

  it('超大帧生成器对短/坏请求也保持脏帧，绝不退化成合法 pickup', () => {
    for (const n of [1, 0, -5, NaN, Infinity, 64]) {
      const raw = hugeFrameFrame(n)
      expect(parseClientMsg(raw), raw).toBeNull()
      const r = checkFrame({ id: 'boundary-huge-short', category: 'oversize', raw, expectNull: true })
      expect(r.unexpectedAccept, raw).toBe(false)
      expect(r.accepted, raw).toBe(false)
    }
  })

  it('边界批次：极端 seed 下全拒、不抛、帧长受控，同 seed 逐帧可重放', () => {
    const seeds = [0, -1, 1e308, NaN, Infinity, -Infinity, 2 ** 32 + 5]
    for (const seed of seeds) {
      const sum = runBoundarySuite(seed)
      expect(sum.violations, String(seed)).toEqual([])
      expect(sum.throws, String(seed)).toBe(0)
      expect(sum.total, String(seed)).toBeGreaterThan(0)
      expect(sum.rejected, String(seed)).toBe(sum.total)
      expect(sum.accepted, String(seed)).toBe(0)
    }
    const cases = generateBoundaryCases(20261126)
    expect(generateBoundaryCases(20261126)).toEqual(cases)
    expect(new Set(cases.map((c) => c.id)).size).toBe(cases.length)
    for (const c of cases) {
      expect(c.raw.length).toBeLessThanOrEqual(MAX_BOUNDARY_RAW_CHARS)
      expect(c.expectNull).toBe(true)
    }
  })
})

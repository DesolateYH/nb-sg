/**
 * 畸形客户端报文的确定性生成器 + parseClientMsg 行为检查器。
 *
 * 纯数据模块：不依赖 DOM / Phaser / 网络，也不改 `shared/protocol.ts` 的报文形状。
 * 所有随机都来自显式 seed，失败只要记下 seed 就能原样重放（与 tests/helpers/rng
 * 的 mulberry32 同款算法，内联一份让 shared 层不反向依赖 tests）。
 *
 * 用途：在协议层之外建立一道「脏帧护栏」的回归网 —— 任意畸形帧喂给
 * parseClientMsg 都不得抛异常，返回的非空结果必须形状干净；期望拒帧的
 * 帧不得被意外放行。生成器覆盖五类常见畸形：错误类型、原型链键、
 * 超界/NaN 数值、截断 JSON、错误消息形状。
 *
 * 注：本模块产出的所有数值/阈值都是 demo 自创，判据全部来自既有协议的
 * 校验函数（isStockItem / isWaystationId / shopCount 等），不引入新协议字段。
 */
import { parseClientMsg } from './protocol'
import { INVENTORY_SLOTS, MAX_INPUT_SEQ, MAX_SKILL_SLOTS } from './constants'

// ---------- 常量与类型 ----------

export type FuzzCategory =
  | 'bad-type'
  | 'proto-key'
  | 'oversize'
  | 'truncated'
  | 'wrong-shape'

export const FUZZ_CATEGORIES: readonly FuzzCategory[] = Object.freeze([
  'bad-type', 'proto-key', 'oversize', 'truncated', 'wrong-shape',
])

/** ClientMsg 的全部合法 t 值。只做「形状是否干净」的只读检查，不是新的协议联合。 */
export const CLIENT_MSG_TYPES: readonly string[] = Object.freeze([
  'join', 'input', 'chat', 'pickup', 'useItem', 'shopBuy', 'shopSell',
  'equip', 'unequip', 'bountyTake', 'bountyClaim', 'travel', 'gather', 'craft',
  'partyInvite', 'partyAccept', 'partyLeave', 'partyDecline',
  'duelRequest', 'duelAccept', 'duelDecline', 'duelLeave',
])

const PROTO_KEYS = ['__proto__', 'toString', 'constructor', 'hasOwnProperty'] as const
const MAX_CASES = 2000

export interface FuzzCase {
  /** `${category}-${index}`，稳定且唯一 */
  id: string
  category: FuzzCategory
  /** 原始 WS 文本（JSON 或刻意损坏的串） */
  raw: string
  /** true = 该帧必须被 parseClientMsg 明确拒绝 */
  expectNull: boolean
}

export interface CheckResult {
  id: string
  category: FuzzCategory
  /** parseClientMsg 是否抛异常（正确实现恒 false） */
  threw: boolean
  /** 是否解析出非空消息 */
  accepted: boolean
  /** 未抛异常且结果形状干净 */
  safe: boolean
  /** expectNull 的帧却被接受 —— 护栏漏了一类畸形 */
  unexpectedAccept: boolean
}

export interface FuzzSummary {
  seed: number
  total: number
  categories: Record<FuzzCategory, number>
  rejected: number
  accepted: number
  throws: number
  /** 有问题的帧：抛异常 / 结果脏 / 期望拒帧却被接受 */
  violations: CheckResult[]
}

// ---------- 确定性随机源（内联 mulberry32） ----------

export function makeRng(seed: number): () => number {
  let a = (Number.isFinite(seed) ? seed : 0) >>> 0
  return () => {
    a = (a + 0x6D2B79F5) | 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick<T>(r: () => number, items: readonly T[]): T {
  return items[Math.floor(r() * items.length)] as T
}

function int(r: () => number, min: number, max: number): number {
  return min + Math.floor(r() * (max - min + 1))
}

// ---------- 只读守门 ----------

export function isKnownClientType(t: unknown): boolean {
  return typeof t === 'string' && (CLIENT_MSG_TYPES as readonly string[]).includes(t)
}

/**
 * 递归查一个值（含数组/嵌套对象）里有没有函数/符号。
 *
 * 接上真实 parseClientMsg 后要对齐它实际产出的形状：input 帧的 `inputs[].cmd`
 * 是嵌套对象，只扫顶层会漏掉埋在命令里的脏值。用 WeakSet 记访问过的对象，
 * 环引用不会无限递归；取值就抛（Proxy/getter）本身也说明结果不干净。
 */
function containsForbiddenValue(v: unknown, seen: WeakSet<object>): boolean {
  if (typeof v === 'function' || typeof v === 'symbol') return true
  if (v === null || typeof v !== 'object') return false
  const obj = v as object
  if (seen.has(obj)) return false
  seen.add(obj)
  try {
    const values = Array.isArray(v)
      ? (v as unknown[])
      : Object.values(v as Record<string, unknown>)
    for (const child of values) {
      if (containsForbiddenValue(child, seen)) return true
    }
  } catch {
    return true
  }
  return false
}

/**
 * 一个 parse 结果是否「形状干净」。null 表示合法拒绝，也算安全。
 * 只查协议层本该保证的不变量：非空结果必须是已知 t 的普通对象，
 * 且不能夹带函数/符号这类会污染渲染与存档的值（含嵌套命令深处）。
 */
export function isSafeParseResult(msg: unknown): boolean {
  if (msg === null) return true
  if (typeof msg !== 'object' || msg === null || Array.isArray(msg)) return false
  const o = msg as Record<string, unknown>
  if (!isKnownClientType(o.t)) return false
  return !containsForbiddenValue(o, new WeakSet<object>())
}

// ---------- 五类畸形帧生成器（全部产出 expectNull 的帧） ----------

const BAD_TYPES = [0, -1, 1.5, true, false, null, [], {}, ['a']] as const
// slot 的 0/1 落在合法区间里，若用 BAD_TYPES 里的 0 会造出合法消息 —— 单独给一组
// 必然越界的槽位（协议层用 Number.isInteger + [0, INVENTORY_SLOTS) 收窄）。
const BAD_SLOTS = [INVENTORY_SLOTS, INVENTORY_SLOTS + 1, -1, 1.5, true, null, [], {}] as const

function badTypeFrame(r: () => number): string {
  const v = pick(r, BAD_TYPES)
  const field = pick(r, ['text', 'inputs', 'slot', 'dropId', 'nickname', 'count', 'itemId'])
  switch (field) {
    case 'text': return JSON.stringify({ t: 'chat', text: v })
    case 'inputs': return JSON.stringify({ t: 'input', inputs: v })
    case 'slot': return JSON.stringify({ t: 'useItem', slot: pick(r, BAD_SLOTS) })
    case 'dropId': return JSON.stringify({ t: 'pickup', dropId: v })
    case 'nickname': return JSON.stringify({ t: 'join', nickname: v, cls: 'jianshi' })
    case 'count': return JSON.stringify({ t: 'shopSell', slot: 0, count: v })
    default: return JSON.stringify({ t: 'shopBuy', itemId: v, count: 1 })
  }
}

function protoKeyFrame(r: () => number): string {
  const k = pick(r, PROTO_KEYS)
  const forms = [
    { t: k },
    { t: 'shopBuy', itemId: k, count: 1 },
    { t: 'travel', to: k },
    { t: 'unequip', part: k },
    { t: 'bountyTake', id: k },
    { t: 'gather', id: k },
    { t: 'craft', out: k },
    { t: 'input', inputs: [{ seq: 1, cmd: k }] },
  ]
  return JSON.stringify(pick(r, forms))
}

function oversizeFrame(r: () => number): string {
  const forms = [
    { t: 'input', inputs: [{ seq: MAX_INPUT_SEQ, cmd: null }] },
    { t: 'input', inputs: [{ seq: 1e308, cmd: null }] },
    { t: 'useItem', slot: INVENTORY_SLOTS },
    { t: 'equip', slot: INVENTORY_SLOTS },
    { t: 'input', inputs: [{ seq: 1, cmd: { type: 'cast', slot: MAX_SKILL_SLOTS } }] },
    { t: 'shopSell', slot: 0, count: 1e308 },
    { t: 'join', nickname: 'a'.repeat(200), cls: 'jianshi' },
    { t: 'pickup', dropId: 'a'.repeat(100) },
    { t: 'input', inputs: Array.from({ length: 101 }, () => ({ seq: 1, cmd: null })) },
  ]
  return JSON.stringify(pick(r, forms))
}

const TRUNC_TEMPLATES = [
  JSON.stringify({ t: 'join', nickname: '赵子龙', cls: 'jianshi' }),
  JSON.stringify({ t: 'input', inputs: [{ seq: 1, cmd: null }] }),
  JSON.stringify({ t: 'chat', text: 'hello world 1234567890' }),
]

function truncatedFrame(r: () => number): string {
  const full = pick(r, TRUNC_TEMPLATES)
  const cut = int(r, 1, full.length - 2)
  return full.slice(0, cut)
}

function wrongShapeFrame(r: () => number): string {
  const forms = [
    'null', '[]', '123', '"text"', 'true', '{}',
    JSON.stringify({ t: 123 }),
    JSON.stringify({ t: null }),
    JSON.stringify({ t: 'input', inputs: {} }),
    JSON.stringify({ t: 'input', inputs: [[1]] }),
    JSON.stringify({ t: 'chat' }),
  ]
  return pick(r, forms)
}

function frameFor(category: FuzzCategory, r: () => number): string {
  switch (category) {
    case 'bad-type': return badTypeFrame(r)
    case 'proto-key': return protoKeyFrame(r)
    case 'oversize': return oversizeFrame(r)
    case 'truncated': return truncatedFrame(r)
    case 'wrong-shape': return wrongShapeFrame(r)
  }
}

/** 给定 seed 与条数，生成确定性的畸形帧序列。count 夹到 [0, 2000]。 */
export function generateFuzzCases(seed: number, count: number): FuzzCase[] {
  const n = Number.isFinite(count) ? Math.max(0, Math.min(MAX_CASES, Math.floor(count))) : 0
  if (n === 0) return []
  const r = makeRng(seed)
  const cases: FuzzCase[] = []
  for (let i = 0; i < n; i++) {
    const category = FUZZ_CATEGORIES[i % FUZZ_CATEGORIES.length] as FuzzCategory
    cases.push({ id: `${category}-${i}`, category, raw: frameFor(category, r), expectNull: true })
  }
  return cases
}

// ---------- 行为检查 ----------

export function checkFrame(c: FuzzCase): CheckResult {
  let threw = false
  let msg = null
  try {
    msg = parseClientMsg(c.raw)
  } catch {
    threw = true
  }
  const accepted = msg !== null
  return {
    id: c.id,
    category: c.category,
    threw,
    accepted,
    safe: !threw && isSafeParseResult(msg),
    unexpectedAccept: c.expectNull && accepted,
  }
}

export function runFuzzSuite(seed: number, count: number): FuzzSummary {
  const categories: Record<FuzzCategory, number> = {
    'bad-type': 0, 'proto-key': 0, oversize: 0, truncated: 0, 'wrong-shape': 0,
  }
  let rejected = 0
  let accepted = 0
  let throws = 0
  const violations: CheckResult[] = []
  for (const c of generateFuzzCases(seed, count)) {
    const res = checkFrame(c)
    categories[c.category]++
    if (res.accepted) accepted++
    else rejected++
    if (res.threw) throws++
    if (res.threw || !res.safe || res.unexpectedAccept) violations.push(res)
  }
  return { seed: seed >>> 0, total: rejected + accepted, categories, rejected, accepted, throws, violations }
}

// ---------- 边界 / 极值帧（R2：seed、帧长、非有限数值、超长串、深嵌套、空批次） ----------

/**
 * 生成器自身的护栏。没有这两条上限，一个 seed 就能让
 * `'x'.repeat(1e9)` 把内存吃光，或让上万层的 `JSON.stringify` 直接 RangeError
 * 把整批 fuzz 跑崩 —— 那不是被测协议的问题，是生成器先死了。
 */
export const MAX_BOUNDARY_RAW_CHARS = 4096
export const MAX_BOUNDARY_NEST_DEPTH = 24

/** 极端 seed（NaN / Infinity / 1e308 / 负数）统一折进 uint32，与 makeRng 同一口径。 */
export function normalizeFuzzSeed(seed: number): number {
  return Number.isFinite(seed) ? seed >>> 0 : 0
}

/** 深层嵌套的 chat 帧：text 是嵌套对象，协议层按「非字符串」拒掉。 */
export function deepNestFrame(depth: number): string {
  const d = Number.isFinite(depth)
    ? Math.max(1, Math.min(MAX_BOUNDARY_NEST_DEPTH, Math.floor(depth)))
    : 1
  let node: unknown = { t: 'leaf' }
  for (let i = 0; i < d; i++) node = { a: node }
  return JSON.stringify({ t: 'chat', text: node })
}

/**
 * 超长 dropId 帧：请求多少都夹进上限内，pickup 的 64 字上界会把整帧拒掉。
 * 下限也必须是 65 —— 短/坏请求若退化成合法 pickup，就会被检查器记成
 * 「期望拒帧却放行」的违例，反而把护栏自己弄脏。
 */
export function hugeFrameFrame(requested: number): string {
  const n = Number.isFinite(requested)
    ? Math.max(65, Math.min(MAX_BOUNDARY_RAW_CHARS - 64, Math.floor(requested)))
    : 65
  return JSON.stringify({ t: 'pickup', dropId: 'x'.repeat(n) })
}

/** 非有限数字字面量帧：JSON 里塞 1e309 / NaN / Infinity，全部应被协议层拒掉。 */
export function nonFiniteFrame(index: number): string {
  const forms = [
    '{"t":"input","inputs":[{"seq":1e309,"cmd":null}]}',
    '{"t":"input","inputs":[{"seq":-1e309,"cmd":null}]}',
    '{"t":"useItem","slot":NaN}',
    '{"t":"shopSell","slot":0,"count":Infinity}',
    '{"t":"input","inputs":[{"seq":1,"cmd":{"type":"cast","slot":-Infinity}}]}',
  ]
  const i = Number.isFinite(index) ? Math.abs(Math.floor(index)) % forms.length : 0
  return forms[i] as string
}

/** 空批次帧：inputs 为空数组，协议层明确拒绝。 */
export function emptyBatchFrame(): string {
  return '{"t":"input","inputs":[]}'
}

const BOUNDARY_BUILDERS: readonly ((seed: number) => string)[] = [
  (s) => deepNestFrame(s),
  (s) => hugeFrameFrame(s),
  (s) => nonFiniteFrame(s),
  () => emptyBatchFrame(),
]

/** 给定极端 seed 生成一批边界帧。顺序稳定、条数固定，全部 expectNull。 */
export function generateBoundaryCases(seed: number): FuzzCase[] {
  const r = makeRng(normalizeFuzzSeed(seed))
  const cases: FuzzCase[] = []
  for (let i = 0; i < BOUNDARY_BUILDERS.length * 3; i++) {
    const build = BOUNDARY_BUILDERS[i % BOUNDARY_BUILDERS.length] as (s: number) => string
    cases.push({
      id: `boundary-${i}`,
      category: 'oversize',
      raw: build(Math.floor(r() * 1e9)),
      expectNull: true,
    })
  }
  return cases
}

/** 跑边界批次：抛异常 / 结果脏 / 拒帧被接受都会记进 violations。 */
export function runBoundarySuite(seed: number): FuzzSummary {
  const cases = generateBoundaryCases(seed)
  const categories: Record<FuzzCategory, number> = {
    'bad-type': 0, 'proto-key': 0, oversize: 0, truncated: 0, 'wrong-shape': 0,
  }
  let rejected = 0
  let accepted = 0
  let throws = 0
  const violations: CheckResult[] = []
  for (const c of cases) {
    const res = checkFrame(c)
    categories[c.category]++
    if (res.accepted) accepted++
    else rejected++
    if (res.threw) throws++
    if (res.threw || !res.safe || res.unexpectedAccept) violations.push(res)
  }
  return {
    seed: normalizeFuzzSeed(seed),
    total: rejected + accepted,
    categories, rejected, accepted, throws, violations,
  }
}

/**
 * 原型污染探针：一条带自有 `__proto__` 属性的 chat 帧。
 * parseClientMsg 必须构造干净的新对象而不是把脏属性挂到原型链上。
 * 返回后会把探针属性从 Object.prototype 上清掉，避免污染后续测试。
 */
export function prototypePollutionProbe(): { polluted: boolean; raw: string } {
  const raw = '{"t":"chat","text":"hi","__proto__":{"polluted":true}}'
  try { parseClientMsg(raw) } catch { /* 抛异常本身也是护栏失效，下面同样会记录 */ }
  const marker = Object.prototype as unknown as Record<string, unknown>
  const polluted = marker.polluted === true
  delete marker.polluted
  return { polluted, raw }
}

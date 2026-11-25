/**
 * measure-route.mjs 的 --only 参数解析。
 *
 * 单独成模块是为了让「缺 mode / 值缺失 / 格式多段」这类错误可以用纯函数测试，
 * 不必起一次 WebSocket 服务端。脚本仍只认同一套规则，这里不重复实现校验。
 */
import { CLASS_IDS, isClassId } from './classes'

export type OnlyMode = 'solo' | 'party'

export interface OnlySpec {
  cls: string
  level: number
  mode: OnlyMode
}

export type OnlyReason =
  | 'missing-value'
  | 'missing-mode'
  | 'bad-class'
  | 'bad-level'
  | 'bad-mode'
  | 'extra-part'

export type ParseOnlyResult =
  | { ok: true; spec: OnlySpec }
  | { ok: false; reason: OnlyReason }

/** 等级只认十进制正整数字面量：0x10 / +12 / 1e2 / 012 / 尾随空格都不算 */
const DECIMAL_INT = /^[1-9]\d*$/

function parseLevel(text: string): number | null {
  if (!DECIMAL_INT.test(text)) return null
  const n = Number(text)
  return Number.isSafeInteger(n) ? n : null
}

/** 解析 jianshi:12:solo。失败时给出**具体原因**，而不是一句笼统的格式提示 */
export function parseOnlySpec(value: unknown): ParseOnlyResult {
  if (typeof value !== 'string' || value.length === 0) {
    return { ok: false, reason: 'missing-value' }
  }
  const parts = value.split(':')
  if (parts.length < 3) return { ok: false, reason: 'missing-mode' }
  if (parts.length > 3) return { ok: false, reason: 'extra-part' }
  const [cls, lv, mode] = parts
  // id 是不可信输入，走现成的类型守卫收窄；别把原型链键当成合法职业
  if (!isClassId(cls)) return { ok: false, reason: 'bad-class' }
  const level = parseLevel(lv)
  if (level === null) return { ok: false, reason: 'bad-level' }
  if (mode === '') return { ok: false, reason: 'missing-mode' }
  if (mode !== 'solo' && mode !== 'party') return { ok: false, reason: 'bad-mode' }
  return { ok: true, spec: { cls, level, mode } }
}

/** 把失败原因翻成人话；一律带 --only，便于从满屏日志里一眼定位 */
export function argErrorText(r: { ok: false; reason: OnlyReason }): string {
  switch (r.reason) {
    case 'missing-value':
      return '参数错误：--only 缺值，要写成 jianshi:12:solo'
    case 'missing-mode':
      return '参数错误：--only 缺 mode（第三段 solo|party 不能少），形如 jianshi:12:solo'
    case 'extra-part':
      return '参数错误：--only 只能三段：职业:等级:solo|party'
    case 'bad-class':
      return `参数错误：--only 的职业必须在 ${CLASS_IDS.join('/')} 之中`
    case 'bad-level':
      return '参数错误：--only 的等级必须是正整数'
    case 'bad-mode':
      return '参数错误：--only 的 mode 只能是 solo 或 party'
  }
}

/** 全矩阵默认检查点，脚本与文案共用同一份常量，避免两处写死漂移 */
export const DEFAULT_CHECKPOINTS: readonly number[] = [12, 15, 20, 25]

/** 一次 measure-route 运行的完整计划（纯数据，脚本据此驱动，不再自己重拆 --only） */
export interface RunPlan {
  mode: 'full' | 'only' | 'materials'
  /** 只有 mode==='only' 时非空，且一定是 parseOnlySpec 校验过的 spec */
  spec: OnlySpec | null
  repeat: number
  gears: string[]
  checkpoints: number[]
}

export type PlanResult = { ok: true; plan: RunPlan } | { ok: false; text: string }

function flagOf(argv: readonly string[], name: string, dflt: string | null): string | null {
  const i = argv.indexOf(`--${name}`)
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : dflt
}

/**
 * 把整条 argv 解析成运行计划。这里复用 --only 的**校验结果**（而不是原始字符串），
 * 让脚本里 `ONLY.split(':')` 那种二次解析彻底消失：等级从一开始就是数字，
 * mode 也是收窄过的 solo|party，任何一条旗标写错都在起服务端之前报错退出。
 */
export function planFromArgv(argv: readonly string[]): PlanResult {
  // 旗标名字写错（含 --key=value 形式）不能再静默走默认值跑全矩阵
  const known = new Set(['--only', '--repeat', '--gear', '--materials'])
  for (const a of argv) {
    if (a.startsWith('--') && !known.has(a)) {
      return { ok: false, text: `参数错误：不认识的旗标 ${a}` }
    }
  }
  const onlyRaw = flagOf(argv, 'only', null)
  // --only 排在最后（连值都没给）不能静默退化成全矩阵
  if (argv.includes('--only') && !onlyRaw) {
    return { ok: false, text: argErrorText({ ok: false, reason: 'missing-value' }) }
  }
  let spec: OnlySpec | null = null
  if (onlyRaw) {
    const parsed = parseOnlySpec(onlyRaw)
    if (!parsed.ok) return { ok: false, text: argErrorText(parsed) }
    spec = parsed.spec
  }
  const repeatRaw = flagOf(argv, 'repeat', null)
  if (argv.includes('--repeat') && !repeatRaw) {
    return { ok: false, text: '参数错误：--repeat 缺值，要写成 --repeat 3' }
  }
  const repeat = Number(repeatRaw ?? '1')
  if (!Number.isInteger(repeat) || repeat <= 0) {
    return { ok: false, text: '参数错误：--repeat 必须是正整数' }
  }
  const gearRaw = flagOf(argv, 'gear', null)
  if (argv.includes('--gear') && !gearRaw) {
    return { ok: false, text: '参数错误：--gear 缺值，要写成 --gear craft 或 --gear craft,shop' }
  }
  const gears = (gearRaw ?? 'craft,shop').split(',')
  if (gears.some((g) => g !== 'craft' && g !== 'shop')) {
    return { ok: false, text: `参数错误：--gear 只能是 craft 或 shop（逗号分隔），收到：${gears.join(',')}` }
  }
  const materials = argv.includes('--materials')
  const mode: RunPlan['mode'] = materials ? 'materials' : (spec ? 'only' : 'full')
  const plan: RunPlan = {
    mode,
    // 契约：只有 mode==='only' 时 spec 非空。--materials 会吞掉 --only，
    // 但如果那一段写错仍要走上面的校验报错，不能因为被吞掉就放过。
    spec: materials ? null : spec,
    repeat,
    gears,
    checkpoints: [...DEFAULT_CHECKPOINTS],
  }
  // 最后一道自审：任何一条旗标组合产出的计划都必须满足文档契约。
  // 正常解析下这里恒为空，但以后往 planFromArgv 加分支时能立刻拦住坏计划。
  const problems = auditPlan(plan)
  if (problems.length) return { ok: false, text: `参数错误：运行计划不合法（${problems[0]}）` }
  return { ok: true, plan }
}

/**
 * 运行计划的不变量审计（纯函数）。把 RunPlan 文档里写死的契约逐条落实成可读问题，
 * 空数组代表干净。planFromArgv 在返回前会用它自审，测试也能拿它去查手工构造的坏计划。
 */
export function auditPlan(plan: RunPlan): string[] {
  const problems: string[] = []
  if (plan.mode === 'only') {
    if (!plan.spec) problems.push('only 模式缺 spec')
  } else if (plan.spec !== null && plan.spec !== undefined) {
    problems.push('非 only 模式不能带 spec')
  }
  const spec = plan.spec
  if (spec) {
    if (!isClassId(spec.cls)) problems.push('spec 的职业非法')
    if (!Number.isSafeInteger(spec.level) || spec.level < 1) problems.push('spec 的等级非法')
    if (spec.mode !== 'solo' && spec.mode !== 'party') problems.push('spec 的模式非法')
  }
  if (!Number.isSafeInteger(plan.repeat) || plan.repeat < 1) problems.push('repeat 必须是正整数')
  if (!Array.isArray(plan.gears) || plan.gears.length === 0) problems.push('gears 不能为空')
  if (plan.gears.some((g) => g !== 'craft' && g !== 'shop')) problems.push('gears 只能是 craft/shop')
  if (!Array.isArray(plan.checkpoints) || plan.checkpoints.length === 0
    || plan.checkpoints.some((c) => !Number.isSafeInteger(c) || c < 1)) {
    problems.push('checkpoints 必须是正整数数组')
  }
  return problems
}

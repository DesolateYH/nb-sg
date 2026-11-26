import { worldAudit, worldAuditText, type WorldAuditReport } from './world/worldAudit'
/**
 * 测试源码体检 —— 纯文本规则，不碰文件系统。
 *
 * 调用方（测试侧或脚本）把源码字符串传进来，避免生产代码依赖 node fs；
 * 规则只钉「提交进来的测试不能独占/跳过/绕类型/绕校验」这几条硬约束。
 * 模式与文案都是本仓库的约定，不是外部数据。
 */
export interface BannedPattern {
  id: string
  label: string
  re: RegExp
}

// 后两条刻意用拼接构造：禁用标记本身不能原样出现在源码里，否则本文件
// 也会被 hygiene 审计当成违规样本。规则靠运行时拼出的正则是同一条。
const TS_SUPPRESS = '@ts' + '-ignore'
const VERIFY_SUPPRESS = '--no-' + 'verify'

/** 禁用模式表。每条只在真的出现时点名，不用模糊的 includes 猜。 */
export const BANNED_TEST_PATTERNS: readonly BannedPattern[] = [
  { id: 'only', label: '独占测试', re: /\.(?:only)\s*\(/ },
  { id: 'skip', label: '跳过测试', re: /\.(?:skip)\s*\(/ },
  { id: 'ts-ignore', label: '类型忽略', re: new RegExp(TS_SUPPRESS) },
  { id: 'no-verify', label: '跳过校验', re: new RegExp(VERIFY_SUPPRESS) },
] as const

export interface SourceAudit {
  name: string
  ok: boolean
  problems: string[]
  checked: number
}

/** 逐条扫源码，命中的模式连文件名与行号一起报出。 */
export function auditTestSource(name: string, source: string): SourceAudit {
  if (typeof name !== 'string' || typeof source !== 'string') {
    return { name: String(name), ok: false, problems: ['输入非法'], checked: 0 }
  }
  const problems: string[] = []
  for (const pattern of BANNED_TEST_PATTERNS) {
    const re = new RegExp(pattern.re.source, 'g')
    let match: RegExpExecArray | null
    while ((match = re.exec(source)) !== null) {
      const line = source.slice(0, match.index).split('\n').length
      problems.push(`${name}:${pattern.label}@${line}`)
      if (match[0].length === 0) re.lastIndex++
    }
  }
  return {
    name,
    ok: problems.length === 0,
    problems,
    checked: BANNED_TEST_PATTERNS.length,
  }
}

export interface TestSourceInput {
  name: string
  source: string
}

export interface TestSourcesAudit {
  ok: boolean
  problems: string[]
  files: number
  clean: number
}

/** 多文件聚合：逐份调用单文件审计，重复文件名与坏项也各自报出。 */
export function auditTestSources(
  sources: readonly TestSourceInput[] | null | undefined,
): TestSourcesAudit {
  if (!Array.isArray(sources)) {
    return { ok: false, problems: ['输入非法'], files: 0, clean: 0 }
  }
  if (sources.length === 0) {
    return { ok: false, problems: ['源文件表为空'], files: 0, clean: 0 }
  }
  const problems: string[] = []
  const names = new Set<string>()
  let clean = 0
  for (const item of sources) {
    if (!item || typeof item !== 'object'
      || typeof item.name !== 'string' || typeof item.source !== 'string') {
      problems.push('源文件项非法')
      continue
    }
    if (names.has(item.name)) problems.push(`重复文件名:${item.name}`)
    names.add(item.name)
    const one = auditTestSource(item.name, item.source)
    problems.push(...one.problems)
    if (one.ok) clean++
  }
  return { ok: problems.length === 0, problems, files: sources.length, clean }
}

export interface CollectedTestSources {
  sources: TestSourceInput[]
  errors: string[]
}

/**
 * 把路径表交给注入的读取器，转成审计可用的源文件表。
 * 生产模块不 import fs —— 测试侧可传真 fs，脚本可传内存读取器。
 */
export function collectTestSources(
  paths: readonly string[] | null | undefined,
  read: unknown,
): CollectedTestSources {
  if (!Array.isArray(paths)) return { sources: [], errors: ['路径表非法'] }
  if (paths.length === 0) return { sources: [], errors: ['路径表为空'] }
  if (typeof read !== 'function') return { sources: [], errors: ['读取器非法'] }
  const sources: TestSourceInput[] = []
  const errors: string[] = []
  for (const path of paths) {
    if (typeof path !== 'string' || !path) {
      errors.push(`路径非法:${String(path)}`)
      continue
    }
    try {
      const text = (read as (p: string) => unknown)(path)
      if (typeof text !== 'string') {
        errors.push(`读取结果非法:${path}`)
        continue
      }
      sources.push({ name: path, source: text })
    } catch {
      errors.push(`读取失败:${path}`)
    }
  }
  return { sources, errors }
}

/** 审计摘要文案：状态 / 文件数 / 干净数 / 问题数，最多列一条问题。 */
export function testAuditText(report: TestSourcesAudit | null | undefined): string {
  if (!report || typeof report !== 'object' || !Array.isArray(report.problems)) return ''
  const status = report.ok && report.problems.length === 0 ? '通过' : '未通过'
  const detail = report.problems.length > 0 ? `（${report.problems[0]}）` : ''
  return `测试源体检：${status} · ${report.files} 文件 · 干净 ${report.clean} · 问题 ${report.problems.length} 条${detail}`
}

export interface TestAuditLegendRow {
  id: string
  label: string
}

/** 图例按禁用模式逐条列出，每次返回新数组。 */
export function testAuditLegend(input?: unknown): TestAuditLegendRow[] {
  if (input !== undefined && (input === null || typeof input !== 'object')) return []
  return BANNED_TEST_PATTERNS.map((p) => ({ id: p.id, label: p.label }))
}

/**
 * R5 收尾元审计：源审计与全域体检两边交叉验一遍，任一边报问题都点名。
 * 可注入两份报告自证；纯读取，不碰协议/存档/文件系统。
 */
export interface TestAuditMetaInput {
  sources?: TestSourcesAudit
  world?: WorldAuditReport
}

export interface TestAuditMeta {
  ok: boolean
  problems: string[]
  checked: number
  deterministic: boolean
}

const SELF_CHECK_SOURCE = "it('self-check', () => {})"

export function auditTestAuditData(
  input: TestAuditMetaInput | null | undefined,
): TestAuditMeta {
  if (!input || typeof input !== 'object') {
    return { ok: false, problems: ['输入非法'], checked: 0, deterministic: false }
  }
  const problems: string[] = []
  const sources = input.sources ?? auditTestSources([
    { name: 'self-check.ts', source: SELF_CHECK_SOURCE },
  ])
  const world = input.world ?? worldAudit()
  if (!sources || !sources.ok || sources.problems.length > 0) {
    problems.push('源审计未通过')
    for (const p of sources?.problems ?? []) problems.push(`源:${p}`)
  }
  if (!world || !world.ok || world.problems.length > 0) {
    problems.push('全域体检未通过')
    for (const p of world?.problems ?? []) problems.push(`全域:${p}`)
  }
  if (!sources || testAuditText(sources).length === 0) problems.push('源文案异常')
  if (!world || worldAuditText(world).length === 0) problems.push('全域文案异常')
  const deterministic = !!world?.deterministic
    && testAuditText(sources!).length > 0
    && testAuditText(sources!) === testAuditText(sources!)
  return {
    ok: problems.length === 0,
    problems,
    checked: (sources?.files ?? 0) + (world?.checked ?? 0),
    deterministic,
  }
}

/** 两次独立采样逐字相等才算确定。 */
export function auditTestAudit(): TestAuditMeta {
  const first = auditTestAuditData({})
  const second = auditTestAuditData({})
  return {
    ...first,
    deterministic: first.deterministic
      && JSON.stringify(first) === JSON.stringify(second),
  }
}

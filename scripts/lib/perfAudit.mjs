/**
 * perf 纯模块层的一致性审计（确定性抽查，无进程/网络/控制台副作用）。
 *
 * 参数解析、URL 派生、报表行与回归判定此前各自单测，但"这些函数彼此一致"从未被
 * 钉住：checked 抛错与 validate.ok 可能反向、报表行数与浏览器开关脱钩、文本里
 * PASS/FAIL 与行判定打架、failedCount 把趋势项算进去 —— 任一处漂移都会让报表门
 * 变成假绿或假红。这里用固定种子生成一批 argv + 指标样本，逐条查跨函数不变量；
 * 同种子两次调用逐字段相同，不被调用顺序带偏。
 */
import {
  parsePerfArgs,
  validatePerfArgs,
  parsePerfArgsChecked,
  perfUrls,
  perfBuildEnabled,
} from './perfArgs.mjs'
import { perfReportRows, perfReportText, perfFailedCount } from './perfReport.mjs'

/** 固定种子 LCG：审计可复现，调用顺序不影响结果。 */
function auditRng(seed) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * 对 perf 纯模块层做确定性一致性抽查。runs 非整数 / 负数按 0，上限 1000 防跑飞。
 * 合法样本：parse 与 validate/checked 同源、URL 形状正确、构建锁只认远端、
 * 报表行结构与浏览器开关一致、failedCount 等于 gate 且失败的行数、文本逐行判定
 * 与行一致、同输入两次派生完全相同、NaN 指标必然让对应 gate 行 FAIL。
 */
export function perfAudit(runs = 200) {
  const total = Number.isInteger(runs) ? Math.max(0, Math.min(1000, runs)) : 0
  const mismatch = []
  const rand = auditRng(0x7a5eed17)
  const remoteUrl = 'http://example.test/game/'

  for (let k = 0; k < total; k++) {
    const bots = 1 + Math.floor(rand() * 32)
    const sec = 1 + Math.floor(rand() * 60)
    const tickMin = 15 + rand() * 10
    const kbMax = 5 + rand() * 20
    const gapMax = 100 + rand() * 200
    const frameMax = 20 + rand() * 60
    const blockMax = 100 + rand() * 400
    const argv = [
      '--bots', String(bots), '--sec', String(sec),
      '--tick-min', String(tickMin), '--kb-max', String(kbMax),
      '--gap-p95-max', String(gapMax), '--frame-p95-max', String(frameMax),
      '--block-max', String(blockMax),
    ]
    const browser = rand() >= 0.5
    if (!browser) argv.push('--no-browser')
    const remote = rand() < 0.3
    if (remote) argv.push('--remote', remoteUrl)

    // parse 与 validate / checked 必须同源：合法 argv 不抛、校验必过。
    const opt = parsePerfArgs(argv)
    const v = validatePerfArgs(opt)
    if (!v.ok) mismatch.push(`run ${k}: valid argv rejected ${v.errors.join(',')}`)
    let threw = false
    try {
      parsePerfArgsChecked(argv)
    } catch {
      threw = true
    }
    if (threw) mismatch.push(`run ${k}: checked threw on valid argv`)
    if (threw === v.ok) mismatch.push(`run ${k}: checked/validate disagree`)

    // URL 形状：本地 http/ws 同端口同源；远端补尾斜杠且协议同步升级。
    const port = 10000 + Math.floor(rand() * 50000)
    const urls = perfUrls(opt, port)
    if (remote) {
      if (!urls.httpBase.endsWith('/')) mismatch.push(`run ${k}: remote base no slash`)
      if (urls.wsUrl !== urls.httpBase.replace(/^http/, 'ws')) {
        mismatch.push(`run ${k}: remote ws mismatch ${urls.wsUrl}`)
      }
    } else if (urls.httpBase !== `http://127.0.0.1:${port}/` ||
               urls.wsUrl !== `ws://127.0.0.1:${port}/`) {
      mismatch.push(`run ${k}: local urls mismatch`)
    }

    // 远端压的是别人那一版，本机构建锁恒关；否则与本机构建开关一致。
    if (perfBuildEnabled(opt) !== (remote ? false : opt.build)) {
      mismatch.push(`run ${k}: build lock mismatch`)
    }

    const metrics = {
      tickHz: 18 + rand() * 4,
      deliveredHz: 18 + rand() * 4,
      cpuPct: rand() * 100,
      msgsPerSec: rand() * 400,
      kbPerSec: rand() * 30,
      rawKbPerSec: rand() * 200,
      ratio: 1 + rand() * 20,
      gap: {
        p50: rand() * 100, p95: rand() * 300,
        max: rand() * 500, bunched: Math.floor(rand() * 10),
      },
      frame: {
        p50: rand() * 30, p95: rand() * 80,
        max: rand() * 200, n: 1 + Math.floor(rand() * 2000),
      },
      block: { perSec: rand() * 500, count: Math.floor(rand() * 100) },
    }
    const meta = {
      roomSize: 1 + Math.floor(rand() * 64),
      wallMs: 1000 + Math.floor(rand() * 60000),
      tickRate: 20,
    }

    const rows = perfReportRows(metrics, opt)
    for (const r of rows) {
      if (typeof r.name !== 'string' || typeof r.value !== 'string' ||
          typeof r.limit !== 'string' || typeof r.ok !== 'boolean' ||
          typeof r.gate !== 'boolean') {
        mismatch.push(`run ${k}: bad row shape ${r.name}`)
      }
      if (r.gate && r.limit === '仅趋势') {
        mismatch.push(`run ${k}: gate row with trend limit ${r.name}`)
      }
      if (!r.gate && (!r.ok || r.limit !== '仅趋势')) {
        mismatch.push(`run ${k}: trend row inconsistent ${r.name}`)
      }
    }
    // 回归门只数 gate 且失败的行，趋势项再难看也不进失败计数。
    const wantFail = rows.filter((r) => r.gate && !r.ok).length
    if (perfFailedCount(rows) !== wantFail) {
      mismatch.push(`run ${k}: failedCount ${perfFailedCount(rows)} != ${wantFail}`)
    }
    const expectedRows = browser ? 11 : 7
    if (rows.length !== expectedRows) {
      mismatch.push(`run ${k}: rows ${rows.length} != ${expectedRows}`)
    }

    // 文本行数与逐行判定必须与 rows 一致。
    const text = perfReportText(metrics, opt, meta)
    const verdicts = text.split('\n').filter(
      (l) => l.startsWith('PASS') || l.startsWith('FAIL'),
    )
    if (verdicts.length !== rows.length) {
      mismatch.push(`run ${k}: verdict lines ${verdicts.length} != ${rows.length}`)
    }
    for (let i = 0; i < Math.min(verdicts.length, rows.length); i++) {
      const want = rows[i].ok ? 'PASS' : 'FAIL'
      if (!verdicts[i].startsWith(want) || !verdicts[i].includes(rows[i].name)) {
        mismatch.push(`run ${k}: verdict ${i} disagrees with row ${rows[i].name}`)
      }
    }

    // 阈值取等号算达标：指标恰好等于门槛时对应 gate 行必须是 PASS。
    const atLimit = perfReportRows(
      { ...metrics, tickHz: opt.tickHzMin, kbPerSec: opt.kbMax }, opt,
    )
    const tickAt = atLimit.find((r) => r.name === '服务端 tick 频率')
    const kbAt = atLimit.find((r) => r.name === '每客户端入站（线路）')
    if (!tickAt?.ok || !kbAt?.ok) mismatch.push(`run ${k}: equality not PASS`)

    // NaN 指标绝不静默 PASS：注入 NaN 后对应 gate 行必须 FAIL。
    const nanRows = perfReportRows({ ...metrics, tickHz: NaN }, opt)
    const tickNan = nanRows.find((r) => r.name === '服务端 tick 频率')
    if (!tickNan || tickNan.ok || tickNan.value !== 'NaN Hz') {
      mismatch.push(`run ${k}: NaN tick not FAIL`)
    }

    // 同输入两次派生完全相同。
    if (JSON.stringify(perfReportRows(metrics, opt)) !== JSON.stringify(rows) ||
        perfReportText(metrics, opt, meta) !== text) {
      mismatch.push(`run ${k}: non-deterministic report`)
    }
  }

  return { ok: mismatch.length === 0, runs: total, mismatch }
}

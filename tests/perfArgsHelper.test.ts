import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  parsePerfArgs,
  validatePerfArgs,
  parsePerfArgsChecked,
  perfUrls,
  perfBuildEnabled,
  perfBanner,
} from '../scripts/lib/perfArgs.mjs'
import {
  perfReportRows,
  perfReportText,
  perfFailedCount,
} from '../scripts/lib/perfReport.mjs'
import { perfAudit } from '../scripts/lib/perfAudit.mjs'

describe('parsePerfArgs 参数归一化', () => {
  it('不传参数时给出与 perf.mjs 一致的默认值', () => {
    expect(parsePerfArgs([])).toEqual({
      bots: 7,
      seconds: 20,
      browser: true,
      build: true,
      tickHzMin: 19.4,
      frameP95Max: 40,
      blockMax: 200,
      kbMax: 10,
      gapP95Max: 150,
      profile: false,
      swiftshader: false,
      remote: null,
    })
  })

  it('数值开关解析成数字，布尔开关解析成布尔', () => {
    const o = parsePerfArgs([
      '--bots', '15', '--sec', '30',
      '--no-browser', '--build', 'off', '--profile', '--swiftshader',
    ])
    expect(o.bots).toBe(15)
    expect(o.seconds).toBe(30)
    expect(o.browser).toBe(false)
    expect(o.build).toBe(false)
    expect(o.profile).toBe(true)
    expect(o.swiftshader).toBe(true)
  })

  it('数值开关不给值时得到 NaN，不把 true 当成 1', () => {
    const o = parsePerfArgs(['--sec'])
    expect(Number.isNaN(o.seconds)).toBe(true)
    expect(Number.isNaN(parsePerfArgs(['--bots']).bots)).toBe(true)
  })

  it('remote 保留原始字符串供后续校验，不给值就是 true', () => {
    expect(parsePerfArgs(['--remote', 'http://x/sg/']).remote).toBe('http://x/sg/')
    expect(parsePerfArgs(['--remote']).remote).toBe(true)
  })

  it('重复开关取第一次出现的值，与脚本原来的 arg() 一致', () => {
    expect(parsePerfArgs(['--build', 'off', '--build', 'on']).build).toBe(false)
    expect(parsePerfArgs(['--sec', '1', '--sec', '2']).seconds).toBe(1)
  })

  it('非数组入参退化成空参数，不抛错', () => {
    expect(parsePerfArgs(null as unknown as string[])).toEqual(parsePerfArgs([]))
    expect(parsePerfArgs('x' as unknown as string[])).toEqual(parsePerfArgs([]))
  })
})

describe('validatePerfArgs 校验守门', () => {
  it('合法参数没有错误', () => {
    const v = validatePerfArgs(parsePerfArgs([]))
    expect(v.ok).toBe(true)
    expect(v.errors).toEqual([])
  })

  it('--remote 不给 URL / 非 http(s) 都被点名，不再抛裸 Invalid URL', () => {
    expect(validatePerfArgs(parsePerfArgs(['--remote'])).errors)
      .toContain('--remote')
    expect(validatePerfArgs(parsePerfArgs(['--remote', 'ftp://x/sg'])).errors)
      .toContain('--remote')
    expect(validatePerfArgs(parsePerfArgs(['--remote', 'http://x/sg'])).ok).toBe(true)
    expect(validatePerfArgs(parsePerfArgs(['--remote', 'https://x/sg'])).ok).toBe(true)
  })

  it('数值边界：sec/bots 必须为正，阈值不得为负', () => {
    expect(validatePerfArgs(parsePerfArgs(['--sec', '0'])).errors).toContain('--sec')
    expect(validatePerfArgs(parsePerfArgs(['--bots', '-1'])).errors).toContain('--bots')
    expect(validatePerfArgs(parsePerfArgs(['--bots', '1.5'])).errors).toContain('--bots')
    expect(validatePerfArgs(parsePerfArgs(['--kb-max', '-5'])).errors).toContain('--kb-max')
  })

  it('数值位不给值或写成非数字都被点名', () => {
    expect(validatePerfArgs(parsePerfArgs(['--sec'])).errors).toContain('--sec')
    expect(validatePerfArgs(parsePerfArgs(['--kb-max', 'abc'])).errors).toContain('--kb-max')
  })

  it('多条违规一次性列全，不漏报', () => {
    const v = validatePerfArgs(parsePerfArgs(['--sec', '0', '--bots', 'abc', '--remote']))
    expect(v.ok).toBe(false)
    expect(v.errors).toContain('--sec')
    expect(v.errors).toContain('--bots')
    expect(v.errors).toContain('--remote')
  })
})

describe('parsePerfArgsChecked 说人话退出', () => {
  it('合法参数返回同形状的 OPT', () => {
    expect(parsePerfArgsChecked(['--sec', '1', '--bots', '2']))
      .toEqual(parsePerfArgs(['--sec', '1', '--bots', '2']))
  })

  it('坏参数抛可读错误，错误里点名字段', () => {
    expect(() => parsePerfArgsChecked(['--sec', '0'])).toThrow(/--sec/)
    expect(() => parsePerfArgsChecked(['--remote'])).toThrow(/--remote/)
    expect(() => parsePerfArgsChecked(['--remote'])).toThrow(/参数错误/)
  })
})

describe('perf.mjs 运行参数集成', () => {
  it('本地模式基址指向本机端口，ws 同源；远端模式补尾斜杠并升级为 ws/wss', () => {
    expect(perfUrls(parsePerfArgs([]), 43127)).toEqual({
      httpBase: 'http://127.0.0.1:43127/',
      wsUrl: 'ws://127.0.0.1:43127/',
    })
    expect(perfUrls(parsePerfArgs(['--remote', 'http://example.com/sg']), 43127))
      .toEqual({
        httpBase: 'http://example.com/sg/',
        wsUrl: 'ws://example.com/sg/',
      })
    expect(perfUrls(parsePerfArgs(['--remote', 'https://x/sg/']), 0))
      .toEqual({ httpBase: 'https://x/sg/', wsUrl: 'wss://x/sg/' })
  })

  it('远端模式不在本机构建 —— 与本机构建开关同源，不各判一次', () => {
    expect(perfBuildEnabled(parsePerfArgs([]))).toBe(true)
    expect(perfBuildEnabled(parsePerfArgs(['--build', 'off']))).toBe(false)
    expect(perfBuildEnabled(parsePerfArgs(['--remote', 'http://x/sg']))).toBe(false)
    expect(perfBuildEnabled(parsePerfArgs(['--build', 'off', '--remote', 'http://x/sg'])))
      .toBe(false)
  })

  it('启动横幅从同一份 OPT 派生，远端标注（远端）', () => {
    const local = perfBanner(parsePerfArgs(['--bots', '3', '--no-browser']),
      perfUrls(parsePerfArgs([]), 9000), 9000)
    expect(local).toBe('服务器 :9000  机器人 3  浏览器 关  窗口 20s')
    const remote = perfBanner(parsePerfArgs(['--remote', 'http://x/sg/']),
      perfUrls(parsePerfArgs(['--remote', 'http://x/sg/']), 0), 0)
    expect(remote).toBe('服务器 http://x/sg/（远端）  机器人 7  浏览器 开  窗口 20s')
  })

  it('perf.mjs 顶部不再内联第二套解析/校验，统一走纯模块', () => {
    const src = readFileSync('scripts/perf.mjs', 'utf8')
    expect(src).toContain('parsePerfArgsChecked(')
    expect(src).toContain('perfUrls(')
    expect(src).toContain('perfBuildEnabled(')
    expect(src).toContain('perfBanner(')
    expect(src).not.toContain('function numArg')
    expect(src).not.toContain('const numericArgs')
  })
})

const metrics = {
  tickHz: 20.1, deliveredHz: 20, cpuPct: 33, msgsPerSec: 164, kbPerSec: 8.2,
  rawKbPerSec: 91, ratio: 11,
  gap: { p50: 51, p95: 88, max: 140, bunched: 2 },
  frame: { p50: 12.3, p95: 31.2, max: 55, n: 900 },
  block: { perSec: 120, count: 24 },
}

describe('perfReport 报表派生层', () => {
  it('达标指标 PASS、越界指标 FAIL，趋势项不参与判定', () => {
    const rows = perfReportRows({
      ...metrics, tickHz: 19.2, kbPerSec: 10.1,
      frame: { ...metrics.frame, p95: 41 },
    }, parsePerfArgs([]))
    const byName = Object.fromEntries(rows.map((r) => [r.name, r]))
    expect(byName['服务端 tick 频率'].ok).toBe(false)
    expect(byName['每客户端入站（线路）'].ok).toBe(false)
    expect(byName['浏览器帧时间 p95'].ok).toBe(false)
    expect(byName['快照送达频率'].ok).toBe(true)
    expect(byName['进程 CPU（含机器人）'].ok).toBe(true)
    expect(byName['进程 CPU（含机器人）'].gate).toBe(false)
    expect(perfFailedCount(rows)).toBe(3)
  })

  it('阈值取等号算达标；NaN 指标绝不静默 PASS', () => {
    const eq = perfReportRows({ ...metrics, tickHz: 19.4, kbPerSec: 10 }, parsePerfArgs([]))
    expect(perfFailedCount(eq)).toBe(0)
    const nan = perfReportRows({ ...metrics, tickHz: NaN, block: { perSec: NaN, count: 0 } },
      parsePerfArgs([]))
    const byName = Object.fromEntries(nan.map((r) => [r.name, r]))
    expect(byName['服务端 tick 频率'].ok).toBe(false)
    expect(byName['主线程被占住'].ok).toBe(false)
    expect(byName['服务端 tick 频率'].value).toBe('NaN Hz')
  })

  it('不开浏览器时不产出浏览器行，开了才产出四行', () => {
    const noBrowser = perfReportRows(metrics, parsePerfArgs(['--no-browser']))
    expect(noBrowser.some((r) => r.name.startsWith('浏览器'))).toBe(false)
    expect(noBrowser.some((r) => r.name === '主线程被占住')).toBe(false)
    const withBrowser = perfReportRows(metrics, parsePerfArgs([]))
    expect(withBrowser.filter((r) => r.name.startsWith('浏览器') || r.name === '主线程被占住'))
      .toHaveLength(4)
  })

  it('整幅报表文本含抬头、分隔线与逐行 PASS/FAIL，人数与窗口来自 meta', () => {
    const text = perfReportText(metrics, parsePerfArgs([]), {
      roomSize: 8, wallMs: 20000, tickRate: 20,
    })
    expect(text).toContain('人数 8   窗口 20.0s   帧样本 900   标称 tick 20Hz')
    expect(text).toContain('─'.repeat(62))
    expect(text).toContain('PASS  服务端 tick 频率')
    expect(text.match(/^PASS|^FAIL/gm)).toHaveLength(perfReportRows(metrics, parsePerfArgs([])).length)
  })

  it('perf.mjs 报表段也走纯模块，不再内联拼行', () => {
    const src = readFileSync('scripts/perf.mjs', 'utf8')
    expect(src).toContain("from './lib/perfReport.mjs'")
    expect(src).toContain('perfReportText(')
    expect(src).not.toContain("console.log('─'.repeat(62))")
  })
})

describe('perfAudit 不变量审计', () => {
  it('默认确定性抽查通过全部 perf 不变量', () => {
    const a = perfAudit()
    expect(a.ok).toBe(true)
    expect(a.mismatch).toEqual([])
    expect(a.runs).toBeGreaterThan(0)
  })

  it('runs 参数守门：0 / 负数 / 非整数 / 超大数 / 非数字', () => {
    expect(perfAudit(0).runs).toBe(0)
    expect(perfAudit(-4).runs).toBe(0)
    expect(perfAudit(2.5).runs).toBe(0)
    expect(perfAudit(1e9).runs).toBe(1000)
    expect(perfAudit('20' as unknown as number).runs).toBe(0)
    expect(perfAudit(NaN).runs).toBe(0)
  })

  it('确定性：两次默认审计逐字段相同', () => {
    expect(perfAudit()).toEqual(perfAudit())
  })

  it('每次从同一随机种子起步，不被上一次调用带偏', () => {
    const a = perfAudit(40)
    perfAudit(200)
    const b = perfAudit(40)
    expect(a).toEqual(b)
  })
})

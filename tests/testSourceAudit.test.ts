/**
 * 全库测试/文档审计（shared/testAudit.ts）的行为测试。
 *
 * 生产模块不碰文件系统：调用方把源码文本传进来，纯函数按禁用模式体检。
 * 这里只喂字符串，集成轮再由测试侧读真文件。
 *
 * ⚠ 下面所有禁用标记都用拼接构造：字面量一旦出现在源码里，
 * 本文件自己就会被 hygiene 审计当成违规样本。
 */
import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  auditTestSource, auditTestSources, collectTestSources, testAuditText, testAuditLegend,
  auditTestAudit, auditTestAuditData, BANNED_TEST_PATTERNS,
} from '../shared/testAudit'
import { worldAudit } from '../shared/world/worldAudit'

const ONLY = 'it' + '.' + 'only('
const SKIP = 'it' + '.' + 'skip('
const TS_IGNORE = '// @ts' + '-ignore'
const NO_VERIFY = 'git commit --no-' + 'verify'

describe('auditTestSource —— 禁用模式体检', () => {
  it('干净源码零问题并报出检查的规则数', () => {
    const clean = "import { it } from 'vitest'\nit('ok', () => expect(1).toBe(1))\n"
    const r = auditTestSource('clean.test.ts', clean)
    expect(r.ok).toBe(true)
    expect(r.problems).toEqual([])
    expect(r.name).toBe('clean.test.ts')
    expect(r.checked).toBe(BANNED_TEST_PATTERNS.length)
  })

  it('独占/跳过/类型忽略/跳过校验逐条点名行号', () => {
    const dirty = [
      `${ONLY}'x', () => {})`,
      `${SKIP}'y', () => {})`,
      TS_IGNORE,
      NO_VERIFY,
    ].join('\n')
    const r = auditTestSource('dirty.test.ts', dirty)
    expect(r.ok).toBe(false)
    expect(r.problems.some((p) => p.includes('独占') && p.includes('1'))).toBe(true)
    expect(r.problems.some((p) => p.includes('跳过测试') && p.includes('2'))).toBe(true)
    expect(r.problems.some((p) => p.includes('类型忽略') && p.includes('3'))).toBe(true)
    expect(r.problems.some((p) => p.includes('跳过校验') && p.includes('4'))).toBe(true)
  })

  it('同一模式多处都报出，坏输入明确拒绝', () => {
    const twice = `${SKIP}'a')\ntest${SKIP.slice(2)}'b')`
    expect(auditTestSource('twice', twice).problems).toHaveLength(2)
    const bad = auditTestSource(null as never, undefined as never)
    expect(bad.ok).toBe(false)
    expect(bad.problems).toEqual(['输入非法'])
  })
})

describe('auditTestSources —— 多文件聚合与坏值守门', () => {
  it('逐文件汇总问题，干净文件不拖累，重复文件名单独报出', () => {
    const dirty = `${ONLY}'x', () => {})`
    const r = auditTestSources([
      { name: 'clean.test.ts', source: "it('ok', () => {})" },
      { name: 'dirty.test.ts', source: dirty },
      { name: 'dirty.test.ts', source: "it('again', () => {})" },
    ])
    expect(r.ok).toBe(false)
    expect(r.files).toBe(3)
    expect(r.problems.some((p) => p.includes('dirty.test.ts') && p.includes('独占'))).toBe(true)
    expect(r.problems.some((p) => p.includes('重复文件名'))).toBe(true)
    expect(r.clean).toBe(2)
  })

  it('全干净时 ok，空表/坏表明确拒绝', () => {
    const good = auditTestSources([{ name: 'a.test.ts', source: "it('x', () => {})" }])
    expect(good.ok).toBe(true)
    expect(good.problems).toEqual([])
    expect(good.clean).toBe(1)
    for (const bad of [null, undefined] as const) {
      expect(auditTestSources(bad).problems).toEqual(['输入非法'])
    }
    expect(auditTestSources(42 as never).problems).toEqual(['输入非法'])
    expect(auditTestSources('x' as never).problems).toEqual(['输入非法'])
    expect(auditTestSources([]).problems).toEqual(['源文件表为空'])
    const badRow = auditTestSources([{ name: null as never, source: 'x' }])
    expect(badRow.problems).toContain('源文件项非法')
  })
})

describe('collectTestSources —— 读真文件接入审计', () => {
  it('注入 fs 读手头四个文件，聚合审计零问题', () => {
    const paths = [
      'tests/testSourceAudit.test.ts',
      'tests/worldAudit.test.ts',
      'tests/touchDegenerate.test.ts',
      'shared/testAudit.ts',
    ]
    const collected = collectTestSources(paths, (p: string) => fs.readFileSync(p, 'utf8'))
    expect(collected.errors).toEqual([])
    expect(collected.sources).toHaveLength(paths.length)
    const report = auditTestSources(collected.sources)
    expect(report.ok, report.problems.join(';')).toBe(true)
    expect(report.clean).toBe(paths.length)
  })

  it('读失败的路径单独报出，不混进源文件表；坏输入明确拒绝', () => {
    const collected = collectTestSources(['ok.ts', 'bad.ts'], (p: string) => {
      if (p === 'bad.ts') throw new Error('boom')
      return "it('x', () => {})"
    })
    expect(collected.sources).toHaveLength(1)
    expect(collected.errors.some((e) => e.includes('bad.ts'))).toBe(true)
    expect(collectTestSources(null, fs.readFileSync).errors).toEqual(['路径表非法'])
    expect(collectTestSources([], fs.readFileSync).errors).toEqual(['路径表为空'])
    expect(collectTestSources(['a.ts'], null as never).errors).toEqual(['读取器非法'])
  })
})

describe('testAudit 文案与图例', () => {
  it('摘要串点名状态、文件数与问题数，坏报告给空串', () => {
    const good = auditTestSources([{ name: 'a.test.ts', source: "it('x', () => {})" }])
    const text = testAuditText(good)
    expect(text).toContain('测试源体检')
    expect(text).toContain('通过')
    expect(text).toContain('1 文件')
    expect(testAuditText(null)).toBe('')
    expect(testAuditText({ ...good, ok: false, problems: ['a:独占测试@1'] }))
      .toContain('独占测试')
  })

  it('图例按禁用模式逐条列出，每次新数组，坏输入空数组', () => {
    const rows = testAuditLegend()
    expect(rows).toHaveLength(BANNED_TEST_PATTERNS.length)
    expect(rows.map((r) => r.id)).toEqual(BANNED_TEST_PATTERNS.map((p) => p.id))
    for (const r of rows) expect(r.label.length).toBeGreaterThan(0)
    expect(testAuditLegend()).not.toBe(rows)
    rows[0].label = '改过'
    expect(testAuditLegend()[0].label).not.toBe('改过')
  })
})

describe('auditTestAudit —— R5 收尾元审计', () => {
  it('真仓库自检零问题、可复现，覆盖源审计与全域体检两边', () => {
    const r = auditTestAudit()
    expect(r.ok).toBe(true)
    expect(r.problems).toEqual([])
    expect(r.checked).toBeGreaterThan(0)
    expect(r.deterministic).toBe(true)
    expect(r).toEqual(auditTestAudit())
  })

  it('注入坏源报告/坏全域报告逐条报出，坏输入明确拒绝', () => {
    const goodSource = auditTestSources([{ name: 'a.ts', source: "it('x', () => {})" }])
    const goodWorld = worldAudit()
    const r = auditTestAuditData({
      sources: { ...goodSource, ok: false, problems: ['a:独占测试@1'] },
      world: { ...goodWorld, ok: false, problems: ['地标:出界'] },
    })
    expect(r.problems.some((p) => p.includes('源'))).toBe(true)
    expect(r.problems.some((p) => p.includes('全域'))).toBe(true)
    expect(auditTestAuditData(null).problems).toEqual(['输入非法'])
  })
})

/**
 * 全库测试/文档审计（shared/testAudit.ts）的行为测试。
 *
 * 生产模块不碰文件系统：调用方把源码文本传进来，纯函数按禁用模式体检。
 * 这里只喂字符串，集成轮再由测试侧读真文件。
 *
 * ⚠ 下面所有禁用标记都用拼接构造：字面量一旦出现在源码里，
 * 本文件自己就会被 hygiene 审计当成违规样本。
 */
import { describe, expect, it } from 'vitest'
import {
  auditTestSource, auditTestSources, BANNED_TEST_PATTERNS,
} from '../shared/testAudit'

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


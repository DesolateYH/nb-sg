import { describe, it, expect } from 'vitest'
import { createChecker } from '../scripts/lib/check.mjs'

describe('createChecker（验收脚本 PASS/FAIL 记账）', () => {
  it('PASS 与 FAIL 行格式稳定，detail 只在非空时追加', () => {
    const lines: string[] = []
    const c = createChecker((s) => lines.push(s))
    c.check('页面可访问', true, 'HTTP 200')
    c.check('是本游戏的页面', false)
    expect(lines).toEqual(['PASS  页面可访问  HTTP 200', 'FAIL  是本游戏的页面'])
  })

  it('failed 只数失败项，failures 保留标签', () => {
    const c = createChecker(() => {})
    c.check('a', true); c.check('b', false); c.check('c', false)
    expect(c.failed).toBe(2)
    expect(c.failures).toEqual(['b', 'c'])
  })

  it('check 返回原始布尔，便于调用方分支', () => {
    const c = createChecker(() => {})
    expect(c.check('ok', true)).toBe(true)
    expect(c.check('no', false)).toBe(false)
  })

  it('失败列表是对外副本，外部 push 不影响内部计数', () => {
    const c = createChecker(() => {})
    c.check('a', false)
    c.failures.push('hacked')
    expect(c.failed).toBe(1)
    expect(c.failures).toEqual(['a'])
  })

  it('默认 logger 存在（不传也能用）', () => {
    const c = createChecker()
    expect(() => c.check('x', true)).not.toThrow()
  })
})

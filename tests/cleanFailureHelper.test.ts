import { describe, it, expect } from 'vitest'
import { expectCleanFailure } from './helpers/cleanFailure'
import type { RunResult } from './helpers/spawnScript'

const okResult = (over: Partial<RunResult> = {}): RunResult => ({
  status: 1, signal: null, out: '参数错误：--bots 必须是正整数\n',
  stdout: '', stderr: '参数错误：--bots 必须是正整数\n',
  spec: { cmd: 'node', args: [] }, ...over,
})

describe('expectCleanFailure（CLI 失败断言复用）', () => {
  it('干净失败通过：状态 1、错误带 flag、无栈无 NaN', () => {
    expect(() => expectCleanFailure(okResult(), '--bots')).not.toThrow()
  })

  it('状态不是 1 时失败', () => {
    expect(() => expectCleanFailure(okResult({ status: 0 }), '--bots')).toThrow()
  })

  it('错误文案没带 flag 时失败', () => {
    expect(() => expectCleanFailure(okResult({ out: '参数错误\n' }), '--bots')).toThrow()
  })

  it('裸栈或 TypeError 漏出时失败', () => {
    // 必须带上 flag，否则会被前一条 flag 匹配先拦下，这里就变成了空测。
    expect(() => expectCleanFailure(okResult({ out: '参数错误：--bots\nTypeError: x\n' }), '--bots')).toThrow()
    expect(() => expectCleanFailure(okResult({ out: '参数错误：--bots\nnode:internal/x\n' }), '--bots')).toThrow()
  })

  it('NaN 污染输出时失败', () => {
    expect(() => expectCleanFailure(okResult({ out: '参数错误：--bots\n窗口 NaN\n' }), '--bots')).toThrow()
  })

  it('flag 里的特殊字符不会破坏正则（字面匹配）', () => {
    expect(() => expectCleanFailure(okResult({ out: 'bad --a.b value\n' }), '--a.b')).not.toThrow()
  })
})

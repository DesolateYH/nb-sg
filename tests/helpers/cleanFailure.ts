import { expect } from 'vitest'
import type { RunResult } from './spawnScript'

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * spawn 型 CLI 用例共用的「干净失败」断言：退出码 1、错误文案带 flag、
 * 没有把裸栈/TypeError/NaN 漏给调用方。避免每个文件各抄一套正则。
 */
export function expectCleanFailure(r: Pick<RunResult, 'status' | 'out'>, flag: string, opts: { forbid?: RegExp } = {}): void {
  expect(r.status, r.out).toBe(1)
  expect(r.out).toMatch(new RegExp(escape(flag)))
  expect(r.out).not.toMatch(/TypeError|at async|node:internal|^\s+at /m)
  expect(r.out).not.toMatch(/NaN/)
  if (opts.forbid) expect(r.out).not.toMatch(opts.forbid)
}

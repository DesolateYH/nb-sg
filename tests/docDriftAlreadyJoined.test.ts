import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import { errorRetry } from '../shared/protocol'

describe('ALREADY_JOINED 分类的注释没有漂移', () => {
  it('constants.ts 不再把这个码说成「停止重试」', () => {
    const src = readFileSync(new URL('../shared/constants.ts', import.meta.url), 'utf8')
    expect(src).not.toContain('那个码是「停止重试」')
    // 注释要和实际分类一致
    expect(errorRetry('ALREADY_JOINED')).toBe('retry')
  })
})

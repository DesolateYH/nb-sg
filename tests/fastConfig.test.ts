import { describe, it, expect } from 'vitest'
import fast from '../vitest.fast.config'

const t = (fast as { test: Record<string, unknown> }).test

describe('vitest.fast.config（多 lane 下的快速本地门禁）', () => {
  it('排除全部 spawn 型用例，它们才是 90s 超时 flake 的来源', () => {
    const exclude = t.exclude as string[]
    for (const f of [
      'tests/measureMsgGapInput.test.ts', 'tests/perfInput.test.ts',
      'tests/measureRouteInput.test.ts', 'tests/measureConnectionInput.test.ts',
      'tests/shotInput.test.ts', 'tests/verifyDeployGuard.test.ts',
      'tests/spawnScriptHelper.test.ts',
    ]) expect(exclude).toContain(f)
  })

  it('保留默认的 node_modules/dist 排除项', () => {
    const exclude = t.exclude as string[]
    expect(exclude.some((p) => p.includes('node_modules'))).toBe(true)
  })

  it('关掉文件并行、用 threads 池，降低多 lane 抢 CPU 的 worker 启动超时', () => {
    expect(t.fileParallelism).toBe(false)
    expect(t.pool).toBe('threads')
  })

  it('测试文件匹配范围与主配置一致', () => {
    expect(t.include).toEqual(['tests/**/*.test.ts'])
    expect(t.environment).toBe('node')
  })
})

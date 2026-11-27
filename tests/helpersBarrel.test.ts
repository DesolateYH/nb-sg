import { describe, it, expect } from 'vitest'
import * as H from './helpers/index'

describe('tests/helpers 统一出口', () => {
  it('导出全部验证基建（fuzz / 夹具 / 断言）', () => {
    for (const name of [
      'mulberry32', 'withSeed', 'int', 'float', 'oneof', 'pos', 'grid', 'sample',
      'forAll', 'checkEquivalent', 'recordTrace', 'replayTrace', 'traceDigest',
      'protoKey', 'typeConfusion', 'makeGrid', 'openGrid', 'gridFrom',
      'makeInventory', 'makeInputSeq', 'makePlayer', 'withTempDir', 'makeTempDir',
      'runScript', 'KILL_MS', 'TEST_MS', 'expectCleanFailure', 'waitUntil',
      'safeIntervalMs', 'DEFAULT_INTERVAL_MS', 'MIN_INTERVAL_MS',
    ]) expect(H, `helpers 缺少 ${name}`).toHaveProperty(name)
  })

  it('关键基建可直接从统一出口使用', () => {
    const r = H.forAll(H.int(1, 5), (v: number) => v >= 1, { seed: 1, runs: 10 })
    expect(r.ok).toBe(true)
    expect(H.mulberry32(1).next()).toBe(H.mulberry32(1).next())
    expect(H.parseCoord('1,2', 'at')).toEqual({ x: 1, y: 2 })
  })
})

import { describe, it, expect } from 'vitest'
import {
  CLIENT_MSG_TYPES,
  FUZZ_CATEGORIES,
  runFuzzSuite,
  type CheckResult,
  type FuzzSummary,
} from '../shared/protocolFuzzGen'
import {
  fuzzCheckVerdict,
  fuzzReportLines,
  fuzzSummaryVerdict,
} from '../shared/protocolFuzzReport'

const CLEAN = '干净：全帧拒收、无异常、无脏结果'

/** 畸形报文 fuzz 的不变量审计：只查既有导出的一致性，不改生成器/协议。 */
describe('protocolFuzz — 不变量审计（导出表 / checker-report 判决一致性）', () => {
  it('坏 throws 计数与非数组 violations 不得把整批判决伪造成干净', () => {
    const sum = runFuzzSuite(20261126, 30)
    expect(fuzzSummaryVerdict(sum)).toBe(CLEAN)

    for (const bad of [NaN, Infinity, -Infinity, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, '0', null]) {
      const s = { ...sum, throws: bad as number, violations: [] }
      expect(fuzzSummaryVerdict(s), `throws=${String(bad)}`).not.toBe(CLEAN)
    }
    for (const badV of [null, undefined, 'none', 0, {}]) {
      const s = { ...sum, throws: 0, violations: badV as unknown as CheckResult[] }
      expect(fuzzSummaryVerdict(s), `violations=${String(badV)}`).not.toBe(CLEAN)
    }
  })

  it('生成器导出的类别表与消息类型表被冻结，外部无法偷偷改写', () => {
    expect(Object.isFrozen(FUZZ_CATEGORIES)).toBe(true)
    expect(Object.isFrozen(CLIENT_MSG_TYPES)).toBe(true)
  })

  it('checker/report 判决一致：违例帧逐帧判异常，整批也绝不干净', () => {
    const sum = runFuzzSuite(20261126, 30)
    const dirty: FuzzSummary = {
      ...sum,
      throws: 0,
      violations: [{
        id: 'oversize-0', category: 'oversize',
        threw: false, accepted: true, safe: true, unexpectedAccept: true,
      }],
    }
    expect(fuzzCheckVerdict(dirty.violations[0]!)).not.toBe('干净')
    expect(fuzzSummaryVerdict(dirty)).not.toBe(CLEAN)
    expect(fuzzReportLines(dirty).some((line) => line.includes('oversize-0'))).toBe(true)
  })
})

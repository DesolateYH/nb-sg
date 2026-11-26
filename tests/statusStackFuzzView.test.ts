import { describe, it, expect } from 'vitest'
import {
  fuzzVerdictText, fuzzSeedText, fuzzSummaryText, fuzzCoverageText,
  fuzzReaderText, fuzzReportRows,
} from '../shared/statusStackFuzzView'
import { statusFuzz } from '../shared/statusStackFuzz'
import { statusFuzzCoverage, statusFuzzReaderCheck } from '../shared/statusStackFuzzIntegration'

describe('statusStackFuzzView 叠层 fuzz 呈现层', () => {
  it('判定与种子文案可读，坏种子 / 坏判定不给垃圾', () => {
    expect(fuzzVerdictText(true)).toContain('一致')
    expect(fuzzVerdictText(false)).toContain('不一致')
    for (const bad of ['yes' as any, null, undefined, 1]) expect(fuzzVerdictText(bad)).toBe('')
    expect(fuzzSeedText(7)).toContain('7')
    for (const bad of [NaN, Infinity, -1, 'x' as any]) expect(fuzzSeedText(bad)).toBe('')
  })

  it('总览 / 覆盖 / 读取文案从报告现算，确定且不含 NaN', () => {
    const report = statusFuzz(7, 60)
    const summary = fuzzSummaryText(report)
    expect(summary).toContain('60')
    expect(summary).not.toContain('NaN')
    expect(fuzzSummaryText(report)).toBe(summary)
    const coverage = fuzzCoverageText(statusFuzzCoverage(7, 60))
    expect(coverage).toContain('覆盖')
    expect(coverage).not.toContain('NaN')
    const reader = fuzzReaderText(statusFuzzReaderCheck(7, 60))
    expect(reader).toContain('移速')
    expect(reader).not.toContain('NaN')
    for (const bad of [null, undefined, {}]) {
      expect(fuzzSummaryText(bad as any)).toBe('')
      expect(fuzzCoverageText(bad as any)).toBe('')
      expect(fuzzReaderText(bad as any)).toBe('')
    }
  })

  it('批量报告行按种子对齐，坏种子表给空', () => {
    const rows = fuzzReportRows([1, 2, 3], 20)
    expect(rows.map((r) => r.seed)).toEqual([1, 2, 3])
    expect(rows.every((r) => r.text.length > 0 && !r.text.includes('NaN'))).toBe(true)
    expect(fuzzReportRows([1, 2, 3], 20)).toEqual(rows)
    expect(fuzzReportRows([], 20)).toEqual([])
    expect(fuzzReportRows([NaN], 20)).toEqual([])
  })
})

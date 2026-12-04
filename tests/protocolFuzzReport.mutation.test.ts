import { describe, expect, it } from 'vitest'
import { fuzzCategoryRows, fuzzReportLines, fuzzSummaryVerdict } from '../shared/protocolFuzzReport'

describe('protocolFuzzReport 变异硬化：坏报表不抛错、计数与违例判决不混淆', () => {
  it('null 或 categories 为 null 的报表返回空行，不抛错', () => {
    expect(fuzzCategoryRows(null as never)).toEqual([])
    expect(fuzzCategoryRows({ categories: null } as never)).toEqual([])
  })

  it('违例列表非数组时判定为报表无效，不当作零违例', () => {
    expect(fuzzSummaryVerdict({ violations: undefined, throws: 0 } as never)).toContain('无法判定')
  })

  it('没有违例但有抛异常时不能判为干净', () => {
    expect(fuzzSummaryVerdict({ violations: [], throws: 1 } as never)).toBe('异常：0 个违例（其中抛异常 1）')
  })

  it('null 报表仍能生成报表行（标题与判决），不抛错', () => {
    expect(fuzzReportLines(null as never)).toHaveLength(2)
  })
})

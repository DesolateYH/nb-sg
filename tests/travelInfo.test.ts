import { describe, expect, it } from 'vitest'
import { travelSummary } from '../client/ui/travelInfo'
import { WAYSTATIONS } from '../shared/waystation'

/**
 * 驿站页开头那行「已踏勘 X / 9」摘要。全屏地图标题报过这个数，
 * 但驿站页本身是一张九行的待办清单，却要逐行数「还没到过」。摘要补上这一眼。
 */

describe('travelSummary', () => {
  it('没踏勘过任何驿站时是 0 / 9', () => {
    const s = travelSummary([])
    expect(s.got).toBe(0)
    expect(s.all).toBe(WAYSTATIONS.length)
    expect(s.text).toBe(`已踏勘 0 / ${WAYSTATIONS.length} 座驿站`)
  })

  it('全部踏勘过时是 9 / 9，文案给出「全走遍」的收尾', () => {
    const s = travelSummary(WAYSTATIONS.map((w) => w.id))
    expect(s.got).toBe(WAYSTATIONS.length)
    expect(s.text).toContain(`已踏勘 ${WAYSTATIONS.length} / ${WAYSTATIONS.length}`)
    expect(s.text).toContain('走遍')
  })

  it('重复/未知 id 不把已踏勘数撑大（按驿站表去重计数）', () => {
    const id = WAYSTATIONS[0]!.id
    const s = travelSummary([id, id, 'not-a-station', 'toString'])
    expect(s.got).toBe(1)
  })

  it('坏快照（null / 非数组）退化成 0 / 9，不抛错', () => {
    expect(travelSummary(null).got).toBe(0)
    expect(travelSummary(undefined as never).all).toBe(WAYSTATIONS.length)
    expect(travelSummary('oops' as never).text).toContain('0 /')
  })
})

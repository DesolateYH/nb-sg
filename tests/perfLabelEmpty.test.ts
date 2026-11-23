import { describe, it, expect, vi, afterEach } from 'vitest'
import { stackLabels } from '../client/render/labels'

/**
 * 性能：stackLabels 在没有任何标签时仍 map/sort/建 placed 数组，
 * 每帧都是无用功（例如地上没有掉落物时）。空表直接返回空 Map。
 */
afterEach(() => vi.restoreAllMocks())

describe('stackLabels 空表早退', () => {
  it('无标签时不触发 map 与 sort，返回空 Map', () => {
    const mapSpy = vi.spyOn(Array.prototype, 'map')
    const sortSpy = vi.spyOn(Array.prototype, 'sort')
    const out = stackLabels([])
    expect(mapSpy).not.toHaveBeenCalled()
    expect(sortSpy).not.toHaveBeenCalled()
    expect(out.size).toBe(0)
  })

  it('有标签时仍正常排版', () => {
    const out = stackLabels([{ key: 'a', x: 1, y: 2, w: 3 }])
    expect(out.get('a')).toBe(2)
  })
})

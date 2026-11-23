import { describe, it, expect } from 'vitest'
import { partyShare, partySharePreview } from '../shared/party'

describe('partyShare 与 preview 的人数口径', () => {
  it('小数人数按 floor 处理，与预览一致', () => {
    expect(partyShare(100, 2.9)).toBe(partyShare(100, 2))
    expect(partySharePreview(100, 2.9).each).toBe(partyShare(100, 2))
    expect(partySharePreview(100, 2.9).text).toBe('2 人队：每人 65，全队共 130')
  })

  it('合法整数人数行为不变', () => {
    expect(partyShare(100, 1)).toBe(100)
    expect(partyShare(100, 4)).toBe(33)
    expect(partyShare(100, 0)).toBe(0)
    expect(partyShare(100, NaN)).toBe(0)
  })
})

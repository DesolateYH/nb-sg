import { describe, it, expect } from 'vitest'
import { photoSpotOf, photoAlbum, composeCaption, PHOTO_POSES } from '../shared/world/photoSpot'
import { LANDMARKS } from '../shared/world/landmarks'

describe('photoSpot — 地标打卡相册', () => {
  it('八处地标各有打卡姿势', () => {
    for (const l of LANDMARKS) {
      const spot = photoSpotOf(l.id)
      expect(spot).not.toBeNull()
      expect(PHOTO_POSES).toContain(spot!.pose)
    }
  })

  it('未知 id 与原型键返回 null', () => {
    expect(photoSpotOf('nope')).toBeNull()
    expect(photoSpotOf('toString')).toBeNull()
  })

  it('相册只收踏勘过的地标，重复不重复', () => {
    const album = photoAlbum(['lm-wangzhu', 'lm-wangzhu', 'nope', 'lm-chitie'])
    expect(album.length).toBe(2)
    expect(album.every((p) => p.pose.length > 0)).toBe(true)
  })

  it('题词组合地点/时辰/天气，三者影响文案', () => {
    const a = composeCaption('lm-wangzhu', '子时', 'clear', 3)
    const b = composeCaption('lm-wangzhu', '午时', 'rain', 3)
    const c = composeCaption('lm-chitie', '子时', 'clear', 3)
    expect(a).not.toBe(b)
    expect(a).not.toBe(c)
    expect(a).toContain('望竹台')
    expect(b).toContain('细雨')
  })

  it('坏输入：未知 id / 非字符串时辰天气 / NaN 等级不抛错', () => {
    expect(composeCaption('nope', '子时', 'clear', 1)).toBe('')
    expect(composeCaption('lm-wangzhu', null as never, 'clear', 1).length).toBeGreaterThan(0)
    expect(composeCaption('lm-wangzhu', '子时', 'nope', 1)).toContain('晴')
    expect(composeCaption('lm-wangzhu', '子时', 'toString', 1)).toContain('晴')
    expect(composeCaption('lm-wangzhu', '子时', '__proto__', 1)).toContain('晴')
    expect(composeCaption('lm-wangzhu', '子时', 'clear', NaN).length).toBeGreaterThan(0)
  })
})

import { describe, expect, it } from 'vitest'
import { GUIDE_KEY_PREFIX, guideKeyOf, guideText } from '../client/ui/guide'

describe('新手引导 — 变异硬化（存储键定长、攻击提示的触屏分支）', () => {
  it('哈希只有 7 位十六进制时，存储键仍补齐到 8 位（同一角色的键长度恒定）', () => {
    // FNV-1a('cred248') = 0x029ed2cd，不补零会变成 7 位
    expect(guideKeyOf('cred248')).toBe(GUIDE_KEY_PREFIX + '029ed2cd')
  })

  it('攻击提示：触屏说「点怪锁定」，键鼠说「右键点怪」，两端不互换', () => {
    expect(guideText('attack', true)).toBe('点一只怪锁定普攻')
    expect(guideText('attack', false)).toBe('右键点一只怪普攻')
  })
})

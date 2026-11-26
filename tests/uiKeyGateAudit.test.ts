import { describe, it, expect } from 'vitest'
import { KEY } from '../client/input/Keys'
import { UI_ALLOWED_KEYS } from '../client/input/uiAllowedKeys'
import { uiKeyGateAudit } from '../client/ui/uiKeyGateReadout'

/**
 * 窄审计：只读核对 uiKeyGateReadout 的边沿判据与 Keys.uiActive 闸是否一致。
 * 只覆盖放行键开/关、一个明确的游戏键、放行键集锚定三类确定情形；
 * 不构造、不触碰 null / 代理 / hostile 输入。
 */
describe('uiKeyGateAudit 窄审计读数判据与 Keys 闸一致', () => {
  it('当前放行键集无违规：放行键开保留/关清空，游戏键开丢弃', () => {
    expect(uiKeyGateAudit()).toEqual([])
  })

  it('放行键集锚定到真实 UI_ALLOWED_KEYS：少一个键会被抓出', () => {
    const removed = new Set([...UI_ALLOWED_KEYS])
    removed.delete(KEY.chat)
    const violations = uiKeyGateAudit(removed)
    expect(violations).toContain('放行键集与 UI_ALLOWED_KEYS 不符')
    expect(violations).toContain(`${KEY.chat}：不在放行集合`)
  })
})

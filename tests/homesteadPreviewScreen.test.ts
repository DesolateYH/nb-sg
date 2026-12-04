import { describe, it, expect } from 'vitest'
import { HOMESTEAD_PREVIEW_AT, homesteadPreviewCenter } from '../client/ui/homesteadPreview'
import { screenY } from '../client/render/project'
import { WAYSTATIONS } from '../shared/waystation'

/**
 * 家园地基预览的坐标是**世界坐标**（HOMESTEAD_PREVIEW_AT 注释写明「中心村东侧」）。
 * 画在场景里却要先过 screenY（y × Y_SCALE），和驿站、玩家、NPC 一样。
 * 截图里预览没画在驿站旁边：GameScene 直接拿世界 y 当屏幕 y，整块地基被摆到了
 * 屏幕下方视口之外。这一组断言把「同一行、在驿站东侧」钉死在投影空间里。
 */
describe('家园地基预览的屏幕位置', () => {
  const cun = WAYSTATIONS.find((w) => w.id === 'cun')!

  it('中心的 y 是世界 y 经过 screenY 投影后的值，不是裸的世界 y', () => {
    const c = homesteadPreviewCenter()
    expect(c.y).toBe(screenY(HOMESTEAD_PREVIEW_AT.y))
    expect(c.y).not.toBe(HOMESTEAD_PREVIEW_AT.y)
  })

  it('与中心村驿同一行（屏幕 y 相同），且在它东侧', () => {
    const c = homesteadPreviewCenter()
    expect(c.y).toBe(screenY(cun.y))
    expect(c.x).toBeGreaterThan(cun.x)
  })
})

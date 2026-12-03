import { describe, it, expect } from 'vitest'
import { noZoomNote } from '../client/ui/settingsCopy'

describe('noZoomNote：设置页「没有画面缩放」说明（写给玩家看的）', () => {
  const text = noZoomNote()

  it('说明里点名「画面缩放」，玩家能找到对应的问题', () => {
    expect(text).toContain('画面缩放')
  })

  it('讲原因用玩家能懂的话：镜头放大会把界面推出屏幕', () => {
    expect(text).toContain('界面')
    expect(text).toContain('屏幕')
  })

  it('不泄漏开发侧的内部措辞', () => {
    expect(text).not.toMatch(/另一轮|工作量|摄像机|HUD/)
  })
})

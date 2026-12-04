import { describe, expect, it } from 'vitest'
import { hpFlashColor } from '../client/ui/hpFlash'

describe('hpFlashColor — 变异硬化（边界守卫）', () => {
  it('血量恰为 0（已倒下）不闪屏，不因比例 0 落进配色分支', () => {
    expect(hpFlashColor(0, 100)).toBeNull()
  })
})

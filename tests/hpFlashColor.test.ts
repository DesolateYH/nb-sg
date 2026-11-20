import { describe, expect, it } from 'vitest'
import { hpFlashColor } from '../client/ui/hpFlash'

describe('hpFlashColor — 受击闪屏颜色', () => {
  it('掉血按剩余比例给色：满血不闪，越低越红', () => {
    expect(hpFlashColor(100, 100)).toBeNull()
    expect(hpFlashColor(80, 100)).not.toBeNull()
    expect(hpFlashColor(10, 100)).not.toBeNull()
  })

  it('低血比高血更红（颜色通道红占比更高）', () => {
    const high = hpFlashColor(80, 100)!
    const low = hpFlashColor(10, 100)!
    // 低血时红色分量相对绿分量更强
    const redness = (c: number) => ((c >> 16) & 0xff) - ((c >> 8) & 0xff)
    expect(redness(low)).toBeGreaterThan(redness(high))
  })

  it('坏读数返回 null，不画 NaN 色', () => {
    expect(hpFlashColor(NaN, 100)).toBeNull()
    expect(hpFlashColor(50, 0)).toBeNull()
    expect(hpFlashColor(-1, 100)).toBeNull()
  })
})

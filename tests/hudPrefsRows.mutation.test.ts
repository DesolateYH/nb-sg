import { describe, expect, it } from 'vitest'
import type { HudPrefs } from '../client/ui/hudPrefs'
import { hudPrefsToggleRows } from '../client/ui/hudPrefsRows'

describe('hudPrefsToggleRows — 变异硬化（只认严格的 true）', () => {
  it('偏好值是 1 之类的真值而非 true 时，开关仍读作关（与存档口径一致）', () => {
    const p = { showDamage: 1, showParty: 'yes', showFps: true } as unknown as HudPrefs
    expect(hudPrefsToggleRows(p).map((r) => r.on)).toEqual([false, false, true])
  })
})

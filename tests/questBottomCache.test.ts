import { afterEach, describe, expect, it, vi } from 'vitest'
import { QuestBar } from '../client/ui/questBar'
import { NO_INSETS } from '../client/ui/safeArea'
import type { QuestBarView } from '../client/ui/questBar'

function fakeBar() {
  const bar = {
    hidden: true,
    bottom: 100,
    getBoundingClientRect: () => ({ bottom: bar.bottom }),
  }
  vi.stubGlobal('document', { getElementById: (id: string) => (id === 'taskbar' ? bar : null) })
  return bar
}

function probe() {
  const qb = Object.create(QuestBar.prototype) as unknown as {
    measured: { key: string; bottom: number }
    taskbarBottom(v: QuestBarView): number
  }
  qb.measured = { key: '', bottom: 0 }
  return qb
}

const view = { viewW: 800, viewH: 800, insets: NO_INSETS } as QuestBarView

afterEach(() => vi.unstubAllGlobals())

describe('任务栏底边的按视口缓存', () => {
  it('任务栏从隐藏变可见（没改视口）后必须重新量，不能复用隐藏时的默认值', () => {
    const bar = fakeBar()
    const qb = probe()
    const hiddenBottom = qb.taskbarBottom(view) // hidden → defaultBlockedTop
    bar.hidden = false
    bar.bottom = 250
    expect(qb.taskbarBottom(view)).toBe(250)
    expect(250).not.toBe(hiddenBottom)
  })

  it('视口没变、任务栏状态也没变时仍然复用缓存', () => {
    const bar = fakeBar()
    bar.hidden = false
    bar.bottom = 250
    const qb = probe()
    expect(qb.taskbarBottom(view)).toBe(250)
    bar.bottom = 999 // 没改视口/状态，不应重新量
    expect(qb.taskbarBottom(view)).toBe(250)
  })
})

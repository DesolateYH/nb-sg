import { describe, it, expect } from 'vitest'
import { PANEL, minimapRect, overlaps } from '../client/ui/hudLayout'
import {
  MIN_HIT, hitButton, stickKnob, stickVector, touchLayout, uiScaleOf, wantsTouchUi,
} from '../client/ui/touchLayout'
import { NO_INSETS, insetRect } from '../client/ui/safeArea'

const PORTRAIT = touchLayout(390, 844, 7)
const LANDSCAPE = touchLayout(844, 390, 7)
const TABLET = touchLayout(820, 1180, 7)
const ALL = [PORTRAIT, LANDSCAPE, TABLET]

/** iPhone 竖屏那一档：刘海 47、home 条 34 */
const NOTCH = { top: 47, right: 0, bottom: 34, left: 0 }

function box(b: { x: number; y: number; r: number }) {
  return { x: b.x - b.r, y: b.y - b.r, w: b.r * 2, h: b.r * 2 }
}

describe('uiScaleOf', () => {
  it('按短边算 —— 横竖屏切换时按钮不该突然变大变小', () => {
    expect(uiScaleOf(390, 844)).toBeCloseTo(uiScaleOf(844, 390))
  })

  it('有上下界 —— 小屏上按钮不能小到点不中，平板上不能大到占半屏', () => {
    expect(uiScaleOf(240, 320)).toBeGreaterThanOrEqual(0.85)
    expect(uiScaleOf(2000, 2000)).toBeLessThanOrEqual(1.4)
  })

  it('非有限短边回下界 —— NaN 算出来会污染整套排版的半径', () => {
    expect(uiScaleOf(NaN, 844)).toBe(0.85)
    expect(uiScaleOf(390, NaN)).toBe(0.85)
    expect(uiScaleOf(NaN, NaN)).toBe(0.85)
  })
})

describe('touchLayout', () => {
  it('每个按钮的命中框都不小于 44 —— Apple HIG 的最小可点尺寸，'
    + '小于它的按钮在手机上是按不准的', () => {
    for (const l of ALL) {
      for (const b of l.buttons) expect(b.r * 2).toBeGreaterThanOrEqual(MIN_HIT)
    }
  })

  it('按钮两两不重叠 —— 叠着的两颗按钮点下去谁响是随机的', () => {
    for (const l of ALL) {
      for (let i = 0; i < l.buttons.length; i++) {
        for (let k = i + 1; k < l.buttons.length; k++) {
          const a = l.buttons[i]
          const b = l.buttons[k]
          expect(
            Math.hypot(a.x - b.x, a.y - b.y),
            `${a.id} 与 ${b.id} 叠在一起`,
          ).toBeGreaterThan(a.r + b.r)
        }
      }
    }
  })

  it('按钮全在屏幕里', () => {
    for (const [i, l] of ALL.entries()) {
      const [w, h] = [[390, 844], [844, 390], [820, 1180]][i]
      for (const b of l.buttons) {
        expect(b.x - b.r).toBeGreaterThanOrEqual(0)
        expect(b.y - b.r).toBeGreaterThanOrEqual(0)
        expect(b.x + b.r).toBeLessThanOrEqual(w)
        expect(b.y + b.r).toBeLessThanOrEqual(h)
      }
    }
  })

  it('按钮不压 HUD 面板 —— 血条被按钮盖住是最不能接受的一种遮挡', () => {
    for (const l of ALL) {
      for (const b of l.buttons) expect(overlaps(box(b), PANEL)).toBe(false)
    }
  })

  it('按钮不压小地图 —— 横屏手机上右列会顶到右上角那块，'
    + '实测「拾」按钮压掉了小地图下沿', () => {
    for (const [i, l] of ALL.entries()) {
      const [w] = [[390, 844], [844, 390], [820, 1180]][i]
      const mm = minimapRect(w)
      if (!mm) continue
      for (const b of l.buttons) {
        expect(overlaps(box(b), mm), `${b.id} 压着小地图`).toBe(false)
      }
    }
  })

  it('摇杆区与按钮不重叠 —— 推摇杆时误触技能是手机上最常见的一种手滑', () => {
    for (const l of ALL) {
      for (const b of l.buttons) {
        expect(
          Math.hypot(l.stick.x - b.x, l.stick.y - b.y),
          `摇杆压着 ${b.id}`,
        ).toBeGreaterThan(l.stick.r + b.r)
      }
    }
  })

  it('摇杆在左半屏下方 —— 左手拇指够得着的地方', () => {
    expect(PORTRAIT.stick.x).toBeLessThan(390 / 2)
    expect(PORTRAIT.stick.y).toBeGreaterThan(844 / 2)
  })

  it('技能按钮的数量跟着职业走 —— 唤灵只有 3 招，'
    + '多画出来的四颗按下去什么都不会发生', () => {
    expect(touchLayout(390, 844, 3).buttons.filter((b) => b.slot >= 0)).toHaveLength(3)
    expect(touchLayout(390, 844, 7).buttons.filter((b) => b.slot >= 0)).toHaveLength(7)
  })

  it('窄屏上技能自动换行 —— 七颗排一行在 390 宽上会顶到摇杆', () => {
    const rows = new Set(PORTRAIT.buttons.filter((b) => b.slot >= 0).map((b) => Math.round(b.y)))
    expect(rows.size).toBeGreaterThan(1)
    // 横屏放得下就不该换行
    const wide = new Set(LANDSCAPE.buttons.filter((b) => b.slot >= 0).map((b) => Math.round(b.y)))
    expect(wide.size).toBe(1)
  })

  it('普攻、金创药、拾取三颗都在', () => {
    for (const id of ['atk', 'med', 'pick'] as const) {
      expect(PORTRAIT.buttons.some((b) => b.id === id)).toBe(true)
    }
  })
})

describe('极矮视口', () => {
  /**
   * 1280×150（桌面拖出的横条、手机分屏）高度只够 HUD 面板那一行。
   * 按原来的 `bottom - 218s`，「拾」落在 y=-35.3：整颗在屏幕外，
   * 于是 hitButton 永远命中不到它 —— 采集、打造、发车、接悬赏
   * 在手机端全部消失。矮到放不下两层时应并成一排，而不是往上叠。
   */
  const CASES: [number, number][] = [[1280, 150], [844, 180]]

  for (const [w, h] of CASES) {
    it(`${w}×${h} 的每颗按钮都完整在视口里`, () => {
      const l = touchLayout(w, h, 7)
      for (const b of l.buttons) {
        expect(b.x - b.r, `${b.id} 左缘出界`).toBeGreaterThanOrEqual(0)
        expect(b.y - b.r, `${b.id} 上缘出界`).toBeGreaterThanOrEqual(0)
        expect(b.x + b.r, `${b.id} 右缘出界`).toBeLessThanOrEqual(w)
        expect(b.y + b.r, `${b.id} 下缘出界`).toBeLessThanOrEqual(h)
      }
    })

    it(`${w}×${h} 的「拾」仍然按得到`, () => {
      const l = touchLayout(w, h, 7)
      const pick = l.buttons.find((b) => b.id === 'pick')!
      // 中心必须在屏幕内，否则「按得到」只是坐标上算得出来
      expect(pick.y).toBeGreaterThanOrEqual(pick.r)
      expect(pick.y).toBeLessThanOrEqual(h - pick.r)
      expect(hitButton(l, pick.x, pick.y)?.id).toBe('pick')
    })
  }
})

describe('静止摇杆的垂直安全区', () => {
  const CASES = [
    { name: '分屏横条', w: 844, h: 150, insets: NO_INSETS },
    { name: '带上下安全区的矮屏', w: 844, h: 180, insets: NOTCH },
    {
      name: '安全区高度小于摇杆直径', w: 844, h: 150,
      insets: { top: 60, right: 0, bottom: 60, left: 0 },
    },
  ]

  for (const { name, w, h, insets } of CASES) {
    it(`${name}时摇杆完整留在有效安全区内`, () => {
      const safe = insetRect(w, h, insets)
      const { stick } = touchLayout(w, h, 7, insets)
      expect(stick.y, '摇杆上缘越出安全区').toBeGreaterThanOrEqual(safe.y + stick.r)
      expect(stick.y, '摇杆下缘越出安全区').toBeLessThanOrEqual(safe.y + safe.h - stick.r)
      expect(stick.x, '摇杆左缘越出安全区').toBeGreaterThanOrEqual(safe.x + stick.r)
      expect(stick.x, '摇杆右缘越出安全区').toBeLessThanOrEqual(safe.x + safe.w - stick.r)
    })
  }

  it('普通手机和平板的摇杆位置与尺寸保持既有排版', () => {
    const fixtures = [
      { w: 390, h: 844, x: 70.2, y: 723.285714, r: 52 },
      { w: 844, h: 390, x: 151.92, y: 269.285714, r: 52 },
      { w: 820, h: 1180, x: 147.6, y: 998, r: 78.4 },
    ]
    for (const { w, h, x, y, r } of fixtures) {
      const { stick } = touchLayout(w, h, 7)
      expect(stick.x).toBeCloseTo(x, 5)
      expect(stick.y).toBeCloseTo(y, 5)
      expect(stick.r).toBeCloseTo(r, 5)
    }
  })
})

describe('矮但两行排得下的视口', () => {
  /**
   * 390×220：rowA=90.8、rowB=34.7，两行相距 56.1px，比两颗小按钮的
   * 直径和（42.5px）还宽 —— 完全排得下。硬并成一排会把「药」塞到
   * x=281.2，压住右上角那两格技能按钮。判据必须是「两行真的挤不下」，
   * 而不是「窗口矮」。
   */
  const SHORT = touchLayout(390, 220, 7)

  it('两行排得下时按钮两两不重叠', () => {
    for (let i = 0; i < SHORT.buttons.length; i++) {
      for (let k = i + 1; k < SHORT.buttons.length; k++) {
        const a = SHORT.buttons[i]
        const b = SHORT.buttons[k]
        expect(
          Math.hypot(a.x - b.x, a.y - b.y),
          `${a.id} 与 ${b.id} 叠在一起`,
        ).toBeGreaterThan(a.r + b.r)
      }
    }
  })

  it('药与拾取都完整在视口里', () => {
    for (const id of ['med', 'pick'] as const) {
      const b = SHORT.buttons.find((x) => x.id === id)!
      expect(b.x - b.r, `${id} 左缘出界`).toBeGreaterThanOrEqual(0)
      expect(b.x + b.r, `${id} 右缘出界`).toBeLessThanOrEqual(390)
      expect(b.y - b.r, `${id} 上缘出界`).toBeGreaterThanOrEqual(0)
      expect(b.y + b.r, `${id} 下缘出界`).toBeLessThanOrEqual(220)
    }
  })

  /**
   * 左右各 156 的安全区只剩 78px 宽。挤成一排时「药」若按
   * `colX - 62s` 硬算会落到 x=134.75，整颗在安全区左缘之外 ——
   * 那一片按下去是系统手势/黑边，不是游戏。
   */
  it('左右安全区很窄时药与拾取的中心仍在安全区内', () => {
    const insets = { top: 0, right: 156, bottom: 0, left: 156 }
    const l = touchLayout(390, 220, 7, insets)
    const left = insets.left
    const right = 390 - insets.right
    for (const id of ['med', 'pick'] as const) {
      const b = l.buttons.find((x) => x.id === id)!
      expect(b.x, `${id} 跑出安全区左缘`).toBeGreaterThanOrEqual(left + b.r)
      expect(b.x, `${id} 跑出安全区右缘`).toBeLessThanOrEqual(right - b.r)
    }
  })
})

describe('hitButton', () => {
  it('点在按钮中心就是那一颗', () => {
    const b = PORTRAIT.buttons[0]
    expect(hitButton(PORTRAIT, b.x, b.y)?.id).toBe(b.id)
  })

  it('点在空处是 null —— 那一下要漏给战场，否则整个右下角都点不到怪', () => {
    expect(hitButton(PORTRAIT, 195, 300)).toBeNull()
  })

  it('命中框比画出来的圆大一圈 —— 手指按下的点和看到的位置总有偏差', () => {
    const b = PORTRAIT.buttons.find((x) => x.id === 'atk')!
    expect(hitButton(PORTRAIT, b.x + b.r + 4, b.y)?.id).toBe('atk')
  })

  it('非有限的触点是 null —— 每个距离比较都是 false，'
    + '会被当成命中了最后一颗按钮', () => {
    expect(hitButton(touchLayout(390, 844, 7), NaN, NaN)).toBeNull()
    expect(hitButton(PORTRAIT, Infinity, 0)).toBeNull()
    expect(hitButton(PORTRAIT, 0, -Infinity)).toBeNull()
  })
})

describe('stickVector', () => {
  const O = { x: 100, y: 700 }

  it('死区内当作没动 —— 手指按住不动时会有几像素的抖，'
    + '不设死区角色会自己原地转圈', () => {
    expect(stickVector(O, 103, 702)).toBeNull()
  })

  it('推出死区就给单位方向', () => {
    const v = stickVector(O, 100 + 60, 700)!
    expect(v.ux).toBeCloseTo(1)
    expect(v.uy).toBeCloseTo(0)
  })

  it('推过头也只给单位向量 —— 满偏之后再推没有额外意义', () => {
    const v = stickVector(O, 100 + 900, 700 + 900)!
    expect(Math.hypot(v.ux, v.uy)).toBeCloseTo(1)
  })

  it('方向对得上八个方位', () => {
    expect(stickVector(O, 100, 700 - 60)!.uy).toBeCloseTo(-1)
    expect(stickVector(O, 100 - 60, 700)!.ux).toBeCloseTo(-1)
  })

  it('非有限的触点不产生方向 —— 否则会发出 NaN 的移动命令', () => {
    expect(stickVector({ x: 0, y: 0 }, NaN, 0)).toBeNull()
    expect(stickVector({ x: 0, y: 0 }, 0, Infinity)).toBeNull()
  })

  it('非有限的原点也不产生方向 —— NaN 原点会算出 NaN 的单位向量', () => {
    expect(stickVector({ x: NaN, y: 0 }, 100, 100)).toBeNull()
    expect(stickVector({ x: Infinity, y: 0 }, 100, 100)).toBeNull()
  })
})

describe('stickKnob', () => {
  it('非有限的触点把摇杆帽留在原点 —— 不能算出 NaN 的偏移', () => {
    expect(stickKnob({ x: 0, y: 0 }, NaN, 0)).toEqual({ dx: 0, dy: 0 })
    expect(stickKnob({ x: 0, y: 0 }, 0, Infinity)).toEqual({ dx: 0, dy: 0 })
  })

  it('非有限的原点把摇杆帽留在原点', () => {
    expect(stickKnob({ x: NaN, y: 0 }, 100, 100)).toEqual({ dx: 0, dy: 0 })
    expect(stickKnob({ x: Infinity, y: 0 }, 100, 100)).toEqual({ dx: 0, dy: 0 })
  })

  it('正常触点下满偏停在圈上', () => {
    const k = stickKnob({ x: 100, y: 700 }, 100 + 900, 700 + 900)
    expect(Math.hypot(k.dx, k.dy)).toBeCloseTo(46, 5)
  })
})

describe('wantsTouchUi', () => {
  const desktop = { coarse: false, maxTouchPoints: 0, search: '' }

  it('粗指针就是触屏', () => {
    expect(wantsTouchUi({ ...desktop, coarse: true })).toBe(true)
  })

  it('报了触点数也算 —— 有些安卓浏览器的 pointer 媒体查询不可靠', () => {
    expect(wantsTouchUi({ ...desktop, maxTouchPoints: 5 })).toBe(true)
  })

  it('鼠标桌面不算 —— 桌面缩小窗口不该切成触屏模式', () => {
    expect(wantsTouchUi(desktop)).toBe(false)
  })

  it('?touch=1 强开，给截图脚本与调试用', () => {
    expect(wantsTouchUi({ ...desktop, search: '?touch=1' })).toBe(true)
    expect(wantsTouchUi({ ...desktop, search: '?a=1&touch=1' })).toBe(true)
  })

  it('?touch=0 不算强开 —— 只认那一个确切的值', () => {
    expect(wantsTouchUi({ ...desktop, search: '?touch=0' })).toBe(false)
  })
})

describe('安全区避让', () => {
  it('零安全区时与从前逐像素相同 —— 桌面端不能因为这一层而挪动一个像素', () => {
    expect(touchLayout(390, 844, 7, NO_INSETS)).toEqual(PORTRAIT)
  })

  it('控件全部退到安全区里 —— 不退的话「攻」按钮压在 home 条上，'
    + '按下去是系统手势而不是普攻', () => {
    const l = touchLayout(390, 844, 7, NOTCH)
    for (const b of l.buttons) {
      expect(b.y + b.r, `${b.id} 压到底部安全区`).toBeLessThanOrEqual(844 - NOTCH.bottom)
      expect(b.x + b.r).toBeLessThanOrEqual(390 - NOTCH.right)
      expect(b.x - b.r).toBeGreaterThanOrEqual(NOTCH.left)
      expect(b.y - b.r).toBeGreaterThanOrEqual(NOTCH.top)
    }
    expect(l.stick.y + l.stick.r).toBeLessThanOrEqual(844 - NOTCH.bottom)
    expect(l.stick.x - l.stick.r).toBeGreaterThanOrEqual(NOTCH.left)
  })

  it('横屏刘海在左侧时摇杆跟着让开 —— 让不开的话摇杆有一半在黑边里', () => {
    const land = { top: 0, right: 0, bottom: 21, left: 59 }
    const l = touchLayout(844, 390, 7, land)
    expect(l.stick.x - l.stick.r).toBeGreaterThanOrEqual(land.left)
  })

  /**
   * PANEL 的坐标是在**安全区里**算的（见 client/ui/Hud.ts），所以按钮的位置
   * 也必须把 safe.y 加回去。漏了的话刘海手机上左缘那两颗会压在血条那一行上
   * ——拍 390×844 + insets 47/34 的图时看得很清楚。
   */
  it('带安全区时也不压 HUD 面板 —— 面板本身是跟着安全区下移的', () => {
    const ins = { top: 47, right: 0, bottom: 34, left: 0 }
    for (const [w, h] of [[390, 844], [844, 390]] as [number, number][]) {
      const l = touchLayout(w, h, 7, ins)
      const panel = {
        x: PANEL.x + ins.left, y: PANEL.y + ins.top, w: PANEL.w, h: PANEL.h,
      }
      for (const b of l.buttons) {
        expect(overlaps(box(b), panel), `${w}×${h} ${b.id}`).toBe(false)
      }
    }
  })

  it('避让之后按钮之间仍然不重叠', () => {
    const l = touchLayout(390, 844, 7, NOTCH)
    for (let i = 0; i < l.buttons.length; i++) {
      for (let k = i + 1; k < l.buttons.length; k++) {
        const a = l.buttons[i]
        const b = l.buttons[k]
        expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.id} 与 ${b.id}`)
          .toBeGreaterThan(a.r + b.r)
      }
    }
  })

  it('命中框仍然不小于 44', () => {
    for (const b of touchLayout(390, 844, 7, NOTCH).buttons) {
      expect(b.r * 2).toBeGreaterThanOrEqual(MIN_HIT)
    }
  })

  /**
   * `?insets=0,999,0,999` 会被夹到左右各 156，390 宽上只剩 78 的可用区。
   * 这时「互不重叠」已经不可能，优先级变成**先保证按得到**：所有控件
   * 都必须落在安全区里，不能缩到刘海或系统手势区底下。
   */
  it('极端刘海下摇杆与按钮都不越出安全区 —— 上屏比互不重叠更重要', () => {
    const l = touchLayout(390, 844, 7, { top: 0, right: 156, bottom: 0, left: 156 })
    for (const b of l.buttons) {
      expect(b.x - b.r, `${b.id} 左边越出安全区`).toBeGreaterThanOrEqual(156)
      expect(b.x + b.r, `${b.id} 右边越出安全区`).toBeLessThanOrEqual(234)
    }
    expect(l.stick.x - l.stick.r, '摇杆左边越出安全区').toBeGreaterThanOrEqual(156)
    expect(l.stick.x + l.stick.r, '摇杆右边越出安全区').toBeLessThanOrEqual(234)
  })

  /**
   * 300 宽、左右各 120（40% 夹取上限）时安全区只剩 60，比普攻直径还窄。
   * 只夹中心的话 min/max 区间是空的：按钮会被右对齐，左边反而压回刘海。
   * 必须先按安全区把半径缩下来，再算位置。
   */
  it('安全区比按钮还窄时先缩半径 —— 普攻不能压回左边', () => {
    const l = touchLayout(300, 653, 7, { top: 0, right: 120, bottom: 0, left: 120 })
    for (const b of l.buttons) {
      expect(b.x - b.r, `${b.id} 左边越出安全区`).toBeGreaterThanOrEqual(120)
      expect(b.x + b.r, `${b.id} 右边越出安全区`).toBeLessThanOrEqual(180)
    }
    expect(l.stick.x - l.stick.r, '摇杆左边越出安全区').toBeGreaterThanOrEqual(120)
    expect(l.stick.x + l.stick.r, '摇杆右边越出安全区').toBeLessThanOrEqual(180)
    expect(l.buttons.find((b) => b.id === 'atk')!.r).toBeCloseTo(30)
  })
})

/**
 * 320×180 / 200×150 上摇杆让出的宽度不够，技能被挤成单列（后者）或两列（前者）。
 * 原来每往上一行就固定退 `62s`，到 slot6 时 `bottom - 46s - row*62s` 变成负数
 * （320×180 的 slot6 y=-17.2，200×150 的更负），整颗按钮跑到屏幕上方，
 * hitButton 命中不到 —— 而技能是手机端放招的唯一入口。
 * 行距必须按可用高度自适应压缩，保证每颗中心留在 [r, viewH-r] 内。
 */
describe('极窄矮屏上的技能换行', () => {
  const CASES: [number, number][] = [[320, 180], [200, 150]]

  for (const [w, h] of CASES) {
    it(`${w}×${h} 的 7 颗技能中心都在视口内且都按得到`, () => {
      const l = touchLayout(w, h, 7)
      const skills = l.buttons.filter((b) => b.slot >= 0)
      expect(skills).toHaveLength(7)
      for (const b of skills) {
        expect(b.y, `${b.id} 中心越过上缘`).toBeGreaterThanOrEqual(b.r)
        expect(b.y, `${b.id} 中心越过下缘`).toBeLessThanOrEqual(h - b.r)
        expect(hitButton(l, b.x, b.y)?.id, `${b.id} 按不到`).toBe(b.id)
      }
    })
  }

  /**
   * 复核 falsifier：200×59 时 uiScale 触底 0.85，skillR=20.4、单列 7 行，
   * firstY = 59 - 46*0.85 = 19.9 < r=20.4，`room = firstY - r = -0.5` 为负。
   * 上一版把行距 clamp 成 `max(0, room/(rows-1)) = 0`，7 颗中心全叠在 y=19.9
   * （已在视口上缘之外），hitButton 对每一颗都返回 slot0 —— 只有第一颗按得到。
   * 垂直 room 为负也要把整叠压进 [r, viewH-r] 的带宽里，逐颗 distinct、可命中。
   */
  it('200×59 垂直 room 为负时 7 颗中心仍逐颗 distinct、在视口内且都按得到', () => {
    const l = touchLayout(200, 59, 7)
    const skills = l.buttons.filter((b) => b.slot >= 0)
    expect(skills).toHaveLength(7)
    const ys = skills.map((b) => b.y)
    // 单列布局 x 全相同，中心必须靠 y 区分，否则 hitButton 只会命中第一颗
    expect(new Set(ys).size, '7 颗中心必须互不相同').toBe(7)
    for (const b of skills) {
      expect(Number.isFinite(b.y), `${b.id} 中心非有限`).toBe(true)
      expect(b.y, `${b.id} 中心越过上缘`).toBeGreaterThanOrEqual(b.r)
      expect(b.y, `${b.id} 中心越过下缘`).toBeLessThanOrEqual(59 - b.r)
      expect(hitButton(l, b.x, b.y)?.id, `${b.id} 按不到`).toBe(b.id)
    }
  })

  // 行距只在放不下时才压缩：正常手机布局里的技能 y 必须逐像素保持原样
  it('390×844 的技能行距不变 —— 不为矮屏修 bug 而挪动正常手机的一颗按钮', () => {
    const s = 390 / 420
    const pitch = 62 * s
    const firstY = 844 - 46 * s
    const skills = PORTRAIT.buttons.filter((b) => b.slot >= 0)
    for (const b of skills) {
      const row = Math.floor(b.slot / 3)
      expect(b.y).toBeCloseTo(firstY - row * pitch, 6)
    }
  })
})

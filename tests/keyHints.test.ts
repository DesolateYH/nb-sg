import { describe, it, expect } from 'vitest'
import { KEY } from '../client/input/Keys'
import { allKeyLabels, hintRows, keyLabel } from '../client/ui/keyHints'

/** 把三行说明里出现过的键位文本摊平 */
function shownKeys(): string[] {
  return hintRows().flat().map((h) => h.keys)
}

describe('keyLabel', () => {
  it('数字键去掉 Digit 前缀', () => {
    expect(keyLabel('Digit1')).toBe('1')
    expect(keyLabel('Digit7')).toBe('7')
  })

  it('字母键去掉 Key 前缀', () => {
    expect(keyLabel('KeyS')).toBe('S')
    expect(keyLabel('KeyD')).toBe('D')
  })

  it('Escape 缩写成 Esc —— 键帽上印的是 Esc', () => {
    expect(keyLabel('Escape')).toBe('Esc')
  })

  it('功能键与 Tab / Enter 原样', () => {
    expect(keyLabel('F2')).toBe('F2')
    expect(keyLabel('Tab')).toBe('Tab')
    expect(keyLabel('Enter')).toBe('Enter')
  })
})

describe('hintRows', () => {
  it('**KEY 里每一个键都在说明里出现过**', () => {
    // 这是这个文件存在的全部理由。说明错过三次：转俯视角那轮少改了四项，
    // 多招式那轮把技能键从 Q 换成 1~7 而说明还写着「Q 技能」，
    // 加 E（与 NPC 交互）那轮又漏了一次。
    //
    // **判据必须按整词匹配，不能用 toContain。** 上一版用的是子串包含，
    // 于是 `E` 被 `Enter` 里的那个 E 认成「已覆盖」——漏了整整一个键位，
    // 而这条断言一直是绿的。
    const shown = shownKeys().join(' ')
    for (const label of allKeyLabels()) {
      // 数字键写成区间「1~7」，所以首尾在就算覆盖
      if (/^[2-6]$/.test(label)) continue
      const whole = new RegExp(`(^|[^A-Za-z0-9])${label}([^A-Za-z0-9]|$)`)
      expect(whole.test(shown), `键 ${label} 没在操作说明里出现`).toBe(true)
    }
  })

  it('技能键写成区间，不逐个列出 —— 七格会把那一行撑得比别的都长', () => {
    const first = keyLabel(KEY.slots[0])
    const last = keyLabel(KEY.slots[KEY.slots.length - 1])
    expect(shownKeys()).toContain(`${first}~${last}`)
  })

  it('**说明里不能再出现 Q** —— 它已经不是技能键了', () => {
    const all = hintRows().flat().map((h) => `${h.keys} ${h.label}`).join(' ')
    expect(all).not.toMatch(/\bQ\b/)
  })

  it('每一项都有键位和说明，没有空串', () => {
    for (const h of hintRows().flat()) {
      expect(h.keys.length).toBeGreaterThan(0)
      expect(h.label.length).toBeGreaterThan(0)
    }
  })

  it('分三行：鼠标 / 键盘 / 补充', () => {
    const rows = hintRows()
    expect(rows).toHaveLength(3)
    // 第一行讲鼠标，不该出现键盘键
    expect(rows[0].every((h) => h.keys.includes('右键'))).toBe(true)
  })

  it('键盘那一行覆盖了除数字键与 Esc 之外的所有键', () => {
    const row = hintRows()[1].map((h) => h.keys)
    for (const k of [KEY.stop, KEY.useMedicine, KEY.pickup, KEY.menu, KEY.bag, KEY.chat]) {
      expect(row).toContain(keyLabel(k))
    }
  })

  it('两次调用结果一致 —— 纯函数', () => {
    expect(hintRows()).toEqual(hintRows())
  })
})

describe('触屏那一版说明', () => {
  const rows = hintRows(true)
  const all = rows.flat().map((h) => `${h.keys} ${h.label}`).join(' ')

  it('不提任何键盘键 —— 手机上没有右键也没有数字键，'
    + '照搬键盘那份等于第一屏就在教用不了的操作', () => {
    expect(all).not.toContain('右键')
    for (const k of [KEY.stop, KEY.useMedicine, KEY.pickup, KEY.bag]) {
      expect(all).not.toMatch(new RegExp(`\\b${keyLabel(k)}\\b`))
    }
  })

  it('讲清了摇杆、技能圈与三颗功能键', () => {
    expect(all).toContain('摇杆')
    expect(all).toContain('技能')
    expect(all).toContain('拾取')
  })

  /**
   * 手机上开全屏地图靠任务栏那颗「图」（键盘是 M）。入场说明那一屏只出现一次，
   * 漏了这颗键，手机玩家可能整局都不知道背包里那张全屏地图怎么开 —— 而驿站
   * 「还有哪没去过」正是那张图才能读出来的信息。
   */
  it('讲清了任务栏的「图」= 全屏地图', () => {
    const mapHint = rows.flat().find((h) => h.keys.includes('图'))
    expect(mapHint, '触屏说明里没有「图」这颗按钮').toBeDefined()
    expect(mapHint!.label).toContain('地图')
  })

  it('讲清了要瞄的技能怎么放 —— 那是触屏上唯一不显然的一步', () => {
    expect(all).toContain('指示圈')
  })

  it('每一项都有键位和说明，没有空串', () => {
    for (const h of rows.flat()) {
      expect(h.keys.length).toBeGreaterThan(0)
      expect(h.label.length).toBeGreaterThan(0)
    }
  })

  it('列全九页菜单与用/图两颗动作 —— 只教五页的话手机玩家不知道另外四页存在', () => {
    // 触屏任务栏实际有九页 + 用/图（见 client/index.html 的 #taskbar），
    // 但入场说明里只写了五页。手机玩家看不到打造/悬赏/驿站/组队，
    // 也不知道「用」是采集/打造/发车/接悬赏/买卖的唯一入口。
    const text = rows.flat().map((h) => `${h.keys} ${h.label}`).join(' ')
    for (const page of ['人物', '背包', '技能', '商店', '打造', '悬赏', '驿站', '组队', '设置']) {
      expect(text, `触屏说明漏了菜单页「${page}」`).toContain(page)
    }
    expect(text, '触屏说明漏了「用」动作').toMatch(/用/)
    expect(text, '触屏说明漏了「图」动作').toMatch(/图/)
  })
})

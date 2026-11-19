import { KEY } from '../input/Keys'

/**
 * 入场页的操作说明。**从 KEY 现算，不手写第二份。**
 *
 * 为什么必须这样：这段说明已经错过两次了。
 *   - 转俯视角那一轮：说明还是横版 2D 的「← → 移动 / 空格 跳跃 / A 普攻 /
 *     S 技能」，八项里四项是错的。
 *   - 多招式那一轮：`skill: 'KeyQ'` 换成了 `slots: Digit1..Digit7`，
 *     而说明里仍然写着「Q 技能」和「部分技能按 Q 后先出指示圈」。
 *     Q 现在什么都不做，每个新玩家看到的第一屏就在教错的键。
 *
 * 手写的清单迟早和 KEY 对不上——这和 Keys.ts 里 PREVENT 从 KEY 现算是
 * 同一个理由。配套的单测断言「KEY 里每一个键都在说明里出现过」，
 * 以后再改键位，忘了改说明会直接红。
 */

export interface Hint {
  /** 键位的显示文本 */
  keys: string
  /** 这个键干什么 */
  label: string
}

/** KeyboardEvent.code → 给人看的键名 */
export function keyLabel(code: string): string {
  // 导出的格式化函数：新 UI / 坏 KEY 配置传入非字符串时 code.startsWith
  // 会抛、把入场说明那一整块打断。退化成空串
  if (typeof code !== 'string') return ''
  if (code.startsWith('Digit')) return code.slice(5)
  if (code.startsWith('Key')) return code.slice(3)
  if (code === 'Escape') return 'Esc'
  return code
}

/**
 * 技能栏那一串写成区间（「1~7」）而不是逐个列出。
 * 七个键各占一格会把那一行撑得比别的都长。
 */
function slotRange(): string {
  const first = keyLabel(KEY.slots[0])
  const last = keyLabel(KEY.slots[KEY.slots.length - 1])
  return KEY.slots.length > 1 ? `${first}~${last}` : first
}

/**
 * 触屏任务栏那一排的**全部**入口：九页菜单 + 用/图两颗动作。
 *
 * 原来入场说明里只写了「人物 / 背包 / 技能 / 商店 / 设置」五页，
 * 而 `client/index.html` 的 `#taskbar` 实际有九页外加两颗动作按钮。
 * 少写四页的代价不是「少知道一点」：打造、悬赏、驿站、组队是手机上
 * 唯一能进那四套玩法的入口，不写就等于告诉玩家这几套玩法不存在。
 * 「用」则更是采集/打造/发车/接悬赏/买卖的唯一入口（见 touchLayout.ts）。
 * 所以这里按任务栏的实际条目列全，不手写半份。
 */
export function touchTaskbarHints(): Hint[] {
  return [
    {
      keys: '左上一排',
      label: '菜单九页：人物 / 背包 / 技能 / 商店 / 打造',
    },
    {
      keys: '左上一排',
      label: '悬赏 / 驿站 / 组队 / 设置',
    },
    {
      keys: '用',
      label: '和面前的东西打交道：采集 / 打造 / 发车 / 接悬赏 / 买卖',
    },
    {
      keys: '图',
      label: '全屏地图：驿站在哪、还有哪没去过',
    },
  ]
}

/**
 * 触屏那一版说明。**不能复用键盘那份**：手机上没有右键、没有数字键，
 * 照搬的话每个手机玩家看到的第一屏就在教一套用不了的操作——
 * 和这个文件当初存在的理由是同一个（说明与实际对不上）。
 */
function touchRows(): Hint[][] {
  return [
    [
      { keys: '左半屏', label: '按住推摇杆走路，松手即停' },
      { keys: '点战场', label: '点怪锁定普攻，点地走过去' },
    ],
    [
      { keys: '数字圈', label: '技能（没锁目标时自动锁最近的）' },
      { keys: '攻', label: '打最近的怪' },
      { keys: '药', label: '金创药' },
      { keys: '拾', label: '拾取（自己打的会自动进包）' },
      ...touchTaskbarHints(),
    ],
    [
      {
        keys: '要瞄的技能',
        label: '先点技能圈出指示圈，再点战场上想打的位置',
      },
      {
        // 手机上开全屏地图靠任务栏那颗「图」（键盘是 M）。那张图是唯一能读出
        // 「九座驿站去过几座、哪座没去过」的地方，漏了这颗键就等于把它藏起来
        keys: '图',
        label: '全屏地图（驿站在哪、还有哪没去过）',
      },
    ],
  ]
}

/** 三行说明。第一行鼠标，第二行键盘，第三行补充。触屏走另一份 */
export function hintRows(touch = false): Hint[][] {
  if (touch) return touchRows()
  return [
    [
      { keys: '右键点地', label: '移动' },
      { keys: '右键点怪', label: '普攻（锁定必中，会自动走进射程）' },
    ],
    [
      { keys: slotRange(), label: '技能（没锁目标时自动锁最近的）' },
      { keys: keyLabel(KEY.stop), label: '停手' },
      { keys: keyLabel(KEY.useMedicine), label: '金创药' },
      { keys: keyLabel(KEY.pickup), label: '拾取（自己打的会自动进包）' },
      { keys: keyLabel(KEY.shop), label: '和面前的东西打交道（货郎 / 铁匠 / 悬赏牌 / 驿站 / 采集点）' },
      { keys: keyLabel(KEY.menu), label: '菜单' },
      { keys: keyLabel(KEY.bag), label: '背包' },
      { keys: keyLabel(KEY.map), label: '全屏地图（驿站在哪、还有哪没去过）' },
      { keys: keyLabel(KEY.chat), label: '聊天' },
    ],
    [
      {
        keys: keyLabel(KEY.cancel),
        label: '取消。部分技能按数字键后先出指示圈选落点或方向，左键确认、右键取消',
      },
    ],
  ]
}

/** KEY 里出现过的全部键位显示名，单测用它检查说明有没有漏 */
export function allKeyLabels(): string[] {
    return Object.values(KEY)
    .flatMap((v) => (Array.isArray(v) ? [...v] : [v]))
    .map(keyLabel)
}

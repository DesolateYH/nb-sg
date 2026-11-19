import { INVENTORY_SLOTS } from '../shared/constants'
import { ITEMS } from '../shared/items'
import type { InventorySlot, ItemId, PlayerState } from '../shared/types'

/**
 * 一格背包的形状守门。容器是数组还不够：存档/快照里可能混进 null、字符串
 * 或 count 为 '3' 这类坏槽位，读 s.itemId / s.count 会抛，'3' 还会被 `+=`
 * 拼成字符串。所有遍历背包的入口都先过这一关，坏格子当不存在。
 */
function validSlot(s: unknown): s is InventorySlot {
  if (typeof s !== 'object' || s === null) return false
  const slot = s as InventorySlot
  return typeof slot.itemId === 'string'
    && Number.isSafeInteger(slot.count) && slot.count > 0
}

/**
 * 五铢这一笔加进去之后还是不是安全整数。
 *
 * addItem 给「买入」用了这条守门，但卖货与交差是钱**流进来**的另两条路，
 * 以前直接 `p.wuzhu += …`。逼近 MAX_SAFE_INTEGER 时结果会丢精度，
 * 存档读回又因为不安全被整条丢掉 —— 玩家一夜白干。三条路共用这一条判据。
 */
export function wuzhuAddSafe(current: number, amount: number): boolean {
  return Number.isSafeInteger(current)
    && Number.isFinite(amount)
    && Number.isSafeInteger(current + amount)
}

export function countOf(p: PlayerState, itemId: ItemId): number {
  // inventory 理论上恒是数组，但存档/快照是外部输入；for..of 遇到坏形状
  // 会直接抛，连带消费/合成的整次结算中断。退化成 0 个
  if (!Array.isArray(p.inventory)) return 0
  let n = 0
  for (const s of p.inventory) {
    if (!validSlot(s) || s.itemId !== itemId) continue
    // 两格各接近 MAX_SAFE_INTEGER 时相加会越过安全整数、丢掉精度，
    // 之后「够不够 N 个」的判断就会算错。夹到上限即可：再多也不能成交。
    n = Math.min(Number.MAX_SAFE_INTEGER, n + s.count)
  }
  return n
}

/**
 * 往背包塞正整数件东西。返回 false 表示数量无效或背包满，整笔不做。
 * 五铢是货币，不占格子。
 */
export function addItem(p: PlayerState, itemId: ItemId, count: number): boolean {
  if (!Number.isInteger(count) || count <= 0) return false

  // 必须查自己的键：itemId 可能来自外部输入（协议 / 存档），
  // '__proto__' / 'constructor' / 'toString' 用 ITEMS[itemId] 读到的是
  // 原型链上的东西，拿 stackable 会走错分支把它们塞进背包；
  // 完全不存在的名字直接读 .stackable 会抛 TypeError 中断整次结算
  if (!Object.prototype.hasOwnProperty.call(ITEMS, itemId)) return false

  if (itemId === 'wuzhu') {
    // MAX+1 会变成 9007199254740992（丢精度的安全整数外数）：
    // 再往后所有五铢运算都会算错，且存档读回来这一笔会因为不安全被丢掉
    if (!Number.isSafeInteger(p.wuzhu + count)) return false
    p.wuzhu += count
    return true
  }

  if (ITEMS[itemId].stackable) {
    const slot = p.inventory.find((s) => validSlot(s) && s.itemId === itemId)
    if (slot) {
      // 已有的一格 + 这一笔超出安全整数时整笔不加 —— 溢出后买/卖按错数算，
      // 存档这一格也会因为不安全被读回时整条丢掉
      const next = slot.count + count
      if (!Number.isSafeInteger(next)) return false
      slot.count = next
      return true
    }
    if (p.inventory.length >= INVENTORY_SLOTS) return false
    // 新格子的数量本身就不安全时也别推：同样的「存档读回丢掉」问题
    if (!Number.isSafeInteger(count)) return false
    p.inventory.push({ itemId, count })
    return true
  }

  // 不可堆叠：一件一格。**先确认全部塞得下再动手** —— 商店一次买多件时
  // 只塞一半却当成功，剩下的就凭空没了；直接塞成一格则违反「同名各占一格」，
  // 后面的扣减 / 穿戴也会按错格子数。
  if (p.inventory.length + count > INVENTORY_SLOTS) return false
  for (let i = 0; i < count; i++) p.inventory.push({ itemId, count: 1 })
  return true
}

/** 从指定格子扣掉正整数 n 个，格子空了就移除。返回是否扣成功 */
export function consumeSlot(p: PlayerState, slot: number, n = 1): boolean {
  if (!Number.isInteger(n) || n <= 0) return false
  // slot 是「第几格」：字符串 '0' 也能索引到数组元素并走 splice，
  // 负数和 NaN 虽取不到元素却会让调用方以为扣成功。只认非负整数下标
  if (!Number.isInteger(slot) || slot < 0) return false
  const s = p.inventory[slot]
  if (!validSlot(s) || s.count < n) return false
  s.count -= n
  if (s.count === 0) p.inventory.splice(slot, 1)
  return true
}

/**
 * 按 **itemId** 扣掉正整数 n 个，可以跨多个格子。返回是否扣够了。
 *
 * 与 consumeSlot 的区别：那个认「第几格」（背包页点的是格子），
 * 这个认「哪一样东西」（打造的配方写的是 itemId，不知道它在第几格）。
 *
 * **不够就一个都不扣。** 先数够了再动手 —— 扣到一半发现不够的话，
 * 玩家的材料会凭空少掉一截而什么都没造出来。
 */
export function consumeItem(p: PlayerState, itemId: ItemId, n: number): boolean {
  if (!Number.isInteger(n) || n <= 0) return false
  if (countOf(p, itemId) < n) return false
  let left = n
  for (let i = p.inventory.length - 1; i >= 0 && left > 0; i--) {
    const s = p.inventory[i]
    if (!validSlot(s) || s.itemId !== itemId) continue
    const take = Math.min(s.count, left)
    s.count -= take
    left -= take
    if (s.count === 0) p.inventory.splice(i, 1)
  }
  return true
}

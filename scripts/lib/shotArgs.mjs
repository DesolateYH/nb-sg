import { parseCoord, parseCoordList, parseDrag, parseViewport } from './coord.mjs'
import { CLASS_IDS } from '../../shared/classes.ts'

/**
 * shot.mjs 全部前置校验的唯一出处（纯函数：入参 → 第一条错误或 null）。
 * 起浏览器/构建之前跑一遍，脏参数说人话退出。
 */
export function validateShotOpts(o) {
  // 枚举类开关写错会 silently 走默认值（比如 --via touch 实际当成 key），
  // 拍出来的图根本不是想验的那条路径，所以起浏览器前先拦。
  if (!CLASS_IDS.includes(o.cls)) return '参数错误：--cls 必须是合法职业 id'
  if (o.hud !== 'on' && o.hud !== 'off') return '参数错误：--hud 必须是 on|off'
  if (o.via !== 'key' && o.via !== 'click') return '参数错误：--via 必须是 key|click'
  const WEATHERS = ['rain', 'fog', 'dust', 'clear']
  if (o.weather !== null && !WEATHERS.includes(o.weather)) return '参数错误：--weather 必须是 rain|fog|dust|clear'
  if (o.face !== null && !Number.isFinite(Number(o.face))) return '参数错误：--face 必须是数字'
  if (!Number.isInteger(o.bountyKilled) || o.bountyKilled < 0) {
    return '参数错误：--bounty-killed 必须是非负整数'
  }
  // 键位是 Digit1..Digit7，不是 Q；写 9 会按到不存在的格，拍出空图。
  if (!Number.isInteger(o.slot) || o.slot < 1 || o.slot > 7) {
    return '参数错误：--slot 必须是 1..7 的整数'
  }
  for (const [key, flag] of [['wait', '--wait'], ['zoom', '--zoom'], ['bots', '--bots'], ['notices', '--notices']]) {
    if (!Number.isFinite(o[key]) || o[key] < 0) return `参数错误：${flag} 必须是非负数字`
  }
  if (o.daytime !== null && (!Number.isFinite(Number(o.daytime)) || Number(o.daytime) < 0 || Number(o.daytime) > 1)) {
    return '参数错误：--daytime 必须是 0..1 的数'
  }
  for (const [key, flag] of [['freeze', '--freeze'], ['eliteWindup', '--elite-windup']]) {
    if (o[key] !== null && !Number.isFinite(Number(o[key]))) return `参数错误：${flag} 必须是数字`
  }
  try {
    if (o.at !== null) parseCoord(o.at, 'at', '2400,2400（世界坐标 x,y）')
    if (o.aim !== null) parseCoord(o.aim, 'aim', '2400,2400')
    if (o.moveto !== null) parseCoord(o.moveto, 'moveto', '2400,2400')
    if (o.drag !== null) parseDrag(o.drag)
    if (o.tap !== null) parseCoordList(o.tap, 'tap')
    if (o.click !== null) parseCoordList(o.click, 'click')
    if (o.viewport !== null) parseViewport(o.viewport, 'viewport')
  } catch (e) {
    return e.message
  }
  return null
}

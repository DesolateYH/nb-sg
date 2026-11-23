import { parseCoord, parseCoordList, parseDrag } from './coord.mjs'

/**
 * shot.mjs 全部前置校验的唯一出处（纯函数：入参 → 第一条错误或 null）。
 * 起浏览器/构建之前跑一遍，脏参数说人话退出。
 */
export function validateShotOpts(o) {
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
  } catch (e) {
    return e.message
  }
  return null
}

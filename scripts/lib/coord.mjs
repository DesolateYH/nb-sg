/**
 * shot.mjs 的坐标类参数解析（纯函数）。
 *
 * 原来只有 --at 在起浏览器前校验，--aim / --moveto / --drag / --tap / --click
 * 都直接 split().map(Number) 进 CDP —— 写错就是 NaN 静默拍进图里。这里给
 * 一处统一解析，错误文案带 flag，调用方 catch 后说人话退出。
 */

function nums(value, flag, hint, count) {
  const parts = String(value).split(',')
  if (parts.length !== count || parts.some((v) => v.trim() === '' || !Number.isFinite(Number(v)))) {
    throw new Error(`参数错误：--${flag} 形如 ${hint}`)
  }
  return parts.map((v) => Number(v))
}

export function parseCoord(value, flag, hint = 'x,y') {
  const [x, y] = nums(value, flag, hint, 2)
  return { x, y }
}

export function parseCoordList(value, flag, hint = 'x,y;x,y') {
  const groups = String(value).split(';')
  if (groups.length === 0 || groups.some((g) => g.trim() === '')) {
    throw new Error(`参数错误：--${flag} 形如 ${hint}`)
  }
  return groups.map((g) => parseCoord(g, flag, hint))
}

export function parseDrag(value) {
  const [x0, y0, x1, y1] = nums(value, 'drag', 'x0,y0,x1,y1', 4)
  return { x0, y0, x1, y1 }
}

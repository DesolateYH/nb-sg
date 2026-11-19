/**
 * 小地图图例的固定文字。**纯函数**，放在自己的模块里：GameScene 会用到它，
 * 而那些 GameScene 单测把 render/minimap 整个 mock 掉了，新导出挂在那边会
 * 让 mock 缺项、入场测试全红。
 *
 * 小地图用颜色分五种点（色号在 render/minimap.ts），可从来没说过哪种色是
 * 哪种 —— 全屏地图有 markerLegend，常驻的小地图却没有。这行用颜色名 + 身份
 * 把五种点说清，摆在方框下方不挡画面。
 */
export function minimapLegendText(): string {
  return '黄我 · 绿队友 · 蓝路人 · 红怪 · 金掉落'
}

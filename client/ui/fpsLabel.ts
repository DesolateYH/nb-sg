/**
 * 左上角帧率小字的文案。纯函数，不碰 Phaser，可在 node 里单测。
 *
 * 读数来自 game.loop.actualFps；非有限或负数（刚开局、标签页切回后的
 * 瞬间）显示占位 `--`，不把 NaN 画到屏幕上。
 */
export function fpsLabel(fps: number): string {
  return Number.isFinite(fps) && fps >= 0 ? `FPS ${Math.round(fps)}` : 'FPS --'
}

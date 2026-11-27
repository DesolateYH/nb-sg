/**
 * perf / shot / measure-connection 三个脚本共用的命令行取值（纯函数，不碰进程/网络）。
 *
 * 旧版三份 arg() 只认 `--bots 8` 这种空格写法。写成 `--bots=8` 时找不到 flag，
 * 静默回退默认值：脚本跑起来了、参数却"改了没生效"，是最难查的一类失误。
 * 这里把取值收敛成唯一出处，同时兼容两种写法。
 */

/**
 * 取 flag 的值。两种写法都认：`--bots 8` 与 `--bots=8`；按出现顺序取第一个。
 * 无下一个值或下一个又是 flag 时返回 true（布尔开关用法）。
 */
export function argValue(argv, name, fallback = null) {
  const args = Array.isArray(argv) ? argv : []
  const flag = `--${name}`
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === flag) {
      const v = args[i + 1]
      // 空格形式的值必须也是字符串：数字/对象/null 当没给值，不调用它的 startsWith。
      return typeof v === 'string' && v !== '' && !v.startsWith('--') ? v : true
    }
    if (typeof a === 'string' && a.startsWith(`${flag}=`)) return a.slice(flag.length + 1)
  }
  return fallback
}

/**
 * 把实际给出的 flag 回显成统一的 `--flag=value` 文本（按 names 顺序，只列给出的）。
 * 布尔开关渲染成 `--flag=true`；脚本启动日志用它证明参数没被静默吞掉。
 */
export function argEcho(argv, names) {
  const list = Array.isArray(names) ? names : []
  const rows = []
  for (const name of list) {
    if (typeof name !== 'string') continue
    const v = argValue(argv, name, null)
    if (v === null) continue
    rows.push(`--${name}=${v === true ? 'true' : v}`)
  }
  return rows.join(' ')
}

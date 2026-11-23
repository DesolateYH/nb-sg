/**
 * 验收脚本共用的 PASS/FAIL 记账器。
 * log 注入出去便于单测断言输出格式；失败只记账不中断，脚本结束后统一退出。
 */
export function createChecker(log = console.log) {
  const failures = []
  return {
    check(label, ok, detail = '') {
      log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? '  ' + detail : ''}`)
      if (!ok) failures.push(label)
      return ok
    },
    get failed() { return failures.length },
    get failures() { return [...failures] },
  }
}

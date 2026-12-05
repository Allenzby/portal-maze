// localStorage 在隐私模式/被禁用/沙箱 iframe 中可能直接抛异常，统一做安全封装
function store() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null
    return window.localStorage
  } catch (e) {
    return null
  }
}

export function storageGet(key) {
  var s = store()
  if (!s) return null
  try {
    return s.getItem(key)
  } catch (e) {
    return null
  }
}

export function storageSet(key, value) {
  var s = store()
  if (!s) return false
  try {
    s.setItem(key, value)
    return true
  } catch (e) {
    return false
  }
}

export function storageRemove(key) {
  var s = store()
  if (!s) return
  try {
    s.removeItem(key)
  } catch (e) {
    /* 忽略 */
  }
}

// 读取「最佳步数」：不存在、损坏或非法值一律视为没有记录
export function readBestSteps(key) {
  var raw = storageGet(key)
  if (raw === null || raw === undefined || raw === '') return 0
  var n = parseInt(raw, 10)
  if (!isFinite(n) || n <= 0) return 0
  return n
}

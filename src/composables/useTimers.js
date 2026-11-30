import { onBeforeUnmount } from 'vue'

/** setTimeout amb neteja automàtica en desmuntar el component. */
export function useTimers() {
  let ids = []
  function later(fn, ms) {
    const id = setTimeout(() => {
      ids = ids.filter((x) => x !== id)
      fn()
    }, ms)
    ids.push(id)
    return id
  }
  function clear() {
    ids.forEach(clearTimeout)
    ids = []
  }
  onBeforeUnmount(clear)
  return { later, clear }
}

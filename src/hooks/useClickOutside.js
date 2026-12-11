import { useEffect } from 'react'

// Calls `handler` when the user presses outside `ref` or hits Escape. Only active while `enabled`.
export function useClickOutside(ref, handler, enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined
    const onPointerDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) handler(event)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') handler(event)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [ref, handler, enabled])
}

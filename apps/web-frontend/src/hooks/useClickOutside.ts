import { useEffect, RefObject } from 'react'

/**
 * Custom hook that handles clicks outside of a specified element
 * @param ref - The ref of the element to monitor
 * @param handler - The callback function to execute on outside click
 * @param when - Optional condition to enable/disable the hook
 */
export function useClickOutside<T extends HTMLElement = HTMLElement>(
  ref: RefObject<T | null>,
  handler: (event: MouseEvent | TouchEvent) => void,
  when: boolean = true
): void {
  useEffect(() => {
    if (!when) return

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return
      }

      handler(event)
    }

    // Listen for mousedown and touchstart events
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [ref, handler, when])
}

/**
 * Custom hook that handles clicks outside of multiple refs
 * @param refs - Array of refs to monitor
 * @param handler - The callback function to execute on outside click
 * @param when - Optional condition to enable/disable the hook
 */
export function useClickOutsideMultiple<T extends HTMLElement = HTMLElement>(
  refs: RefObject<T>[],
  handler: (event: MouseEvent | TouchEvent) => void,
  when: boolean = true
): void {
  useEffect(() => {
    if (!when) return

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const isOutsideAllRefs = refs.every(
        (ref) => !ref.current || !ref.current.contains(event.target as Node)
      )

      if (!isOutsideAllRefs) {
        return
      }

      handler(event)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [refs, handler, when])
}

/**
 * Custom hook that handles escape key presses and outside clicks
 * @param ref - The ref of the element to monitor
 * @param onClose - The function to call when escape is pressed or clicked outside
 * @param when - Optional condition to enable/disable the hook
 */
export function useCloseOnEscapeOrOutside<T extends HTMLElement = HTMLElement>(
  ref: RefObject<T>,
  onClose: () => void,
  when: boolean = true
): void {
  // Handle outside clicks
  useClickOutside(ref, onClose, when)

  // Handle escape key
  useEffect(() => {
    if (!when) return

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose, when])
}

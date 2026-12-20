import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'

/**
 * Animates from the previous value to `value` once the element is in view.
 * Instantly jumps to the final value when the user prefers reduced motion.
 */
export function useAnimatedNumber<T extends HTMLElement = HTMLSpanElement>(value: number, duration = 1.1) {
  const ref = useRef<T>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduce = useReducedMotion()
  const [display, setDisplay] = useState(reduce ? value : 0)
  const fromRef = useRef(reduce ? value : 0)

  useEffect(() => {
    if (!inView) return
    if (reduce) {
      setDisplay(value)
      fromRef.current = value
      return
    }
    const controls = animate(fromRef.current, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(v),
    })
    fromRef.current = value
    return () => controls.stop()
  }, [value, inView, reduce, duration])

  return { ref, display }
}

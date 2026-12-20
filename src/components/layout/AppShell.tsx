import { Suspense, useEffect, useState } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { GlassNavigation } from './GlassNavigation'

/** Captures the route element at mount so exit animations keep the old page. */
function FrozenOutlet() {
  const outlet = useOutlet()
  const [frozen] = useState(outlet)
  return frozen
}
import { Footer } from './Footer'
import { PageSkeleton } from './PageSkeleton'

function AmbientBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute -left-[20%] -top-[25%] h-[70vh] w-[70vw] rounded-full bg-[radial-gradient(closest-side,rgb(139_92_246/0.16),transparent)] blur-2xl" />
      <div className="absolute -right-[15%] top-[20%] h-[60vh] w-[55vw] rounded-full bg-[radial-gradient(closest-side,rgb(56_189_248/0.09),transparent)] blur-2xl" />
      <div className="absolute -bottom-[30%] left-[20%] h-[60vh] w-[60vw] rounded-full bg-[radial-gradient(closest-side,rgb(52_211_153/0.05),transparent)] blur-2xl" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </div>
  )
}

export function AppShell() {
  const location = useLocation()
  const reduce = useReducedMotion()

  useEffect(() => {
    const state = location.state as { scrollTo?: string } | null
    if (state?.scrollTo) return // Home handles section scrolling.
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [location.pathname, location.state])

  return (
    <div className="noise relative min-h-dvh">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="sr-only z-[60] rounded-full bg-fg px-4 py-2 text-sm font-medium text-ink-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <AmbientBackground />
      <GlassNavigation />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          id="main"
          tabIndex={-1}
          key={location.pathname}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 outline-none"
        >
          <Suspense fallback={<PageSkeleton />}>
            <FrozenOutlet />
          </Suspense>
        </motion.main>
      </AnimatePresence>
      <Footer />
    </div>
  )
}

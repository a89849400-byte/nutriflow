import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, LayoutDashboard, LineChart, Menu, UserRound, X } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useSectionNav } from '@/hooks/useSectionNav'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/GlassButton'
import { Logo } from './Logo'

type Item = { label: string; to?: string; section?: string; icon?: React.ReactNode }

const linkBase =
  'relative rounded-full px-3.5 py-2 text-sm font-medium text-muted transition-colors duration-200 hover:text-fg focus-visible:text-fg'

export function GlassNavigation() {
  const { t } = useI18n()
  const { results } = useApp()
  const goSection = useSectionNav()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the mobile menu on navigation and lock body scroll while open.
  useEffect(() => setOpen(false), [location.pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const items: Item[] = [
    { label: t('nav.home'), to: '/' },
    { label: t('nav.calculator'), to: '/calculator' },
    { label: t('nav.features'), section: 'features' },
    { label: t('nav.about'), section: 'about' },
  ]
  const appItems: Item[] = [
    { label: t('nav.dashboard'), to: '/dashboard', icon: <LayoutDashboard /> },
    { label: t('nav.progress'), to: '/progress', icon: <LineChart /> },
    { label: t('nav.profile'), to: '/profile', icon: <UserRound /> },
  ]

  const renderItem = (item: Item, mobile = false) => {
    const cls = mobile
      ? 'flex items-center gap-3 rounded-2xl px-4 py-3.5 text-base font-medium text-fg/85 transition-colors hover:bg-white/[0.05] [&_svg]:size-5 [&_svg]:text-muted'
      : linkBase
    if (item.section) {
      return (
        <button
          key={item.label}
          type="button"
          className={cls}
          onClick={() => {
            setOpen(false)
            goSection(item.section!)
          }}
        >
          {mobile && item.icon}
          {item.label}
        </button>
      )
    }
    return (
      <NavLink
        key={item.label}
        to={item.to!}
        end={item.to === '/'}
        className={({ isActive }) =>
          cn(cls, isActive && (mobile ? 'bg-white/[0.06] text-fg' : 'text-fg'))
        }
      >
        {({ isActive }) => (
          <>
            {mobile && item.icon}
            {!mobile && isActive && (
              <motion.span
                layoutId="nav-active"
                className="absolute inset-0 -z-10 rounded-full bg-white/[0.07] shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]"
                transition={{ type: 'spring', bounce: 0.18, duration: 0.5 }}
              />
            )}
            {item.label}
          </>
        )}
      </NavLink>
    )
  }

  const cta = results
    ? { to: '/dashboard', label: 'My Plan' }
    : { to: '/calculator', label: t('nav.getStarted') }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav
        aria-label={t('nav.primary')}
        className={cn(
          'mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-full ps-4 pe-2 transition-[background-color,border-color,box-shadow] duration-300 sm:h-16 sm:ps-5',
          scrolled || open ? 'glass-strong glass-sheen' : 'border border-transparent',
        )}
      >
        <Link to="/" className="shrink-0 rounded-full" aria-label="NutriFlow home">
          <Logo />
        </Link>

        <div className="hidden items-center gap-0.5 lg:flex">
          {items.map((i) => renderItem(i))}
          <span className="mx-2 h-5 w-px bg-white/10" aria-hidden />
          {appItems.slice(0, 2).map((i) => renderItem(i))}
        </div>

        <div className="flex items-center gap-1.5">
          <NavLink
            to="/profile"
            aria-label={t('nav.profile')}
            className={({ isActive }) =>
              cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'hidden lg:inline-flex', isActive && 'bg-white/[0.07] text-fg')
            }
          >
            <UserRound />
          </NavLink>
          <Link to={cta.to} className={cn(buttonVariants({ variant: 'primary', size: 'sm' }), 'hidden sm:inline-flex')}>
            {cta.label}
            <ArrowRight />
          </Link>
          <button
            type="button"
            className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'text-fg lg:hidden')}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong glass-sheen mx-auto mt-2 max-w-6xl rounded-[1.75rem] p-2 lg:hidden"
          >
            <div className="flex flex-col">
              {items.map((i) => renderItem(i, true))}
              <div className="mx-4 my-2 h-px bg-white/[0.07]" />
              {appItems.map((i) => renderItem(i, true))}
            </div>
            <Link to={cta.to} className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'mt-2 w-full')}>
              {cta.label}
              <ArrowRight />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

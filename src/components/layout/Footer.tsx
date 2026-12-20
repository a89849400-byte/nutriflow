import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { useSectionNav } from '@/hooks/useSectionNav'
import { useI18n } from '@/i18n'
import { Logo } from './Logo'

export function Footer() {
  const { t } = useI18n()
  const goSection = useSectionNav()
  const linkCls = 'text-sm text-muted transition-colors hover:text-fg'

  return (
    <footer className="relative z-10 mt-24 border-t border-white/[0.06] bg-ink-950/60">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">Your Body. Your Numbers. Your Nutrition.</p>
            <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
              {t('footer.privacy')}
            </p>
          </div>

          <nav aria-label="Product">
            <h2 className="eyebrow mb-4">Product</h2>
            <ul className="space-y-3">
              <li><Link className={linkCls} to="/calculator">Calculator</Link></li>
              <li><Link className={linkCls} to="/dashboard">Dashboard</Link></li>
              <li><Link className={linkCls} to="/progress">Progress tracker</Link></li>
              <li><Link className={linkCls} to="/profile">Profile &amp; settings</Link></li>
            </ul>
          </nav>

          <nav aria-label="Learn">
            <h2 className="eyebrow mb-4">Learn</h2>
            <ul className="space-y-3">
              <li><button type="button" className={linkCls} onClick={() => goSection('features')}>Features</button></li>
              <li><button type="button" className={linkCls} onClick={() => goSection('how-it-works')}>How it works</button></li>
              <li><button type="button" className={linkCls} onClick={() => goSection('about')}>About &amp; methodology</button></li>
            </ul>
          </nav>

          <div>
            <h2 className="eyebrow mb-4">Privacy</h2>
            <p className="text-sm leading-relaxed text-muted">
              No accounts, cookies or trackers. Measurements are stored in your browser&rsquo;s local storage and can be exported or erased anytime from{' '}
              <Link to="/profile" className="text-fg underline decoration-white/20 underline-offset-4 hover:decoration-white/60">
                Profile
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="mt-12 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
          <p className="text-xs leading-relaxed text-muted">
            <strong className="font-medium text-fg/80">Medical disclaimer. </strong>
            {t('footer.disclaimer')}
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-2 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NutriFlow. {t('footer.rights')}</p>
          <p className="font-mono">Mifflin-St Jeor · v1.0</p>
        </div>
      </div>
    </footer>
  )
}

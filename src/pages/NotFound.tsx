import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { buttonVariants } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'

export default function NotFound() {
  return (
    <div className="mx-auto grid min-h-[70vh] max-w-lg place-items-center px-5 pt-28">
      <GlassCard padding="lg" className="w-full text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-muted">
          <Compass className="size-6" aria-hidden />
        </span>
        <p className="eyebrow mt-6">Error 404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">This page drifted off-plan</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">The page you are looking for doesn&rsquo;t exist or has moved.</p>
        <Link to="/" className={buttonVariants({ variant: 'secondary', className: 'mt-6' })}>
          <ArrowLeft /> Back to home
        </Link>
      </GlassCard>
    </div>
  )
}

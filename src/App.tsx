import { lazy } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { Toaster } from 'sonner'
import { AppProvider } from '@/context/AppContext'
import { AppShell } from '@/components/layout/AppShell'
import Home from '@/pages/Home'
import Calculator from '@/pages/Calculator'
import NotFound from '@/pages/NotFound'

// Chart-heavy routes are code-split and show a skeleton while loading.
const Dashboard = lazy(() => import('@/pages/Dashboard'))
const Progress = lazy(() => import('@/pages/Progress'))
const Profile = lazy(() => import('@/pages/Profile'))

/**
 * HashRouter keeps deep links working on GitHub Pages, which has no
 * server-side rewrites for client routes.
 */
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <HashRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<Home />} />
              <Route path="calculator" element={<Calculator />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="progress" element={<Progress />} />
              <Route path="profile" element={<Profile />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </HashRouter>
        <Toaster
          theme="dark"
          position="bottom-right"
          closeButton
          toastOptions={{
            classNames: {
              toast: '!glass-strong !rounded-2xl !border-white/10 !text-fg !font-sans',
              description: '!text-muted',
              actionButton: '!bg-fg !text-ink-950 !rounded-full',
            },
          }}
        />
      </AppProvider>
    </MotionConfig>
  )
}

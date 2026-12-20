import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/** Scrolls to a landing-page section, navigating home first if needed. */
export function useSectionNav() {
  const navigate = useNavigate()
  const location = useLocation()

  return useCallback(
    (sectionId: string) => {
      if (location.pathname === '/') {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else {
        navigate('/', { state: { scrollTo: sectionId } })
      }
    },
    [location.pathname, navigate],
  )
}

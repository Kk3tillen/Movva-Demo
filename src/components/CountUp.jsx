import { useEffect, useState } from 'react'
import { animate } from 'framer-motion'

/** Animated number (pt-BR thousands separator). */
export default function CountUp({ to, duration = 0.9, delay = 0.15, suffix = '' }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    const c = animate(0, to, { duration, delay, ease: [0.22, 1, 0.36, 1], onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [to, duration, delay])
  return <>{v.toLocaleString('pt-BR')}{suffix}</>
}

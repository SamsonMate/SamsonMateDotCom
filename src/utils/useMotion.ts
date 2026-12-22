import { useEffect, useState } from 'react'

// The visitor's own choice wins; until they make one, follow their device's setting
const startsPaused = () => {
  let saved = null
  try {
    saved = localStorage.getItem('motion')
  } catch { /* storage blocked: follow the device */ }
  return saved ? saved === 'off' : window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Whether animations are paused, and a function to switch that */
export function useMotion(): [boolean, () => void] {
  const [paused, setPaused] = useState(startsPaused)

  useEffect(() => {
    document.documentElement.dataset.motion = paused ? 'off' : 'on'
  }, [paused])

  const toggle = () => {
    setPaused(!paused)
    try {
      localStorage.setItem('motion', paused ? 'on' : 'off')
    } catch { /* it still changes, it just isn't remembered */ }
  }
  return [paused, toggle]
}

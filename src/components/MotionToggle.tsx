// Icon paths from Bootstrap Icons (MIT)
const pause = 'M5.5 3.5A1.5 1.5 0 0 1 7 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5m5 0A1.5 1.5 0 0 1 12 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5'
const play = 'm11.596 8.697-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393'

function MotionToggle({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  const label = paused ? 'Play animations' : 'Pause animations'
  return (
    <button className="motion-toggle" aria-label={label} title={label} onClick={onToggle}>
      <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
        <path d={paused ? play : pause} />
      </svg>
    </button>
  )
}

export default MotionToggle

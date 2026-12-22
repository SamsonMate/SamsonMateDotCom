import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { gridHeight, hexLayout, openSizes } from '../utils/hexLayout'
import Icon from '../components/Icon'
import { github } from '../utils/icons'
import { projects } from '../utils/projects'
import './Projects.css'

function Details({ project: p }: { project: (typeof projects)[number] }) {
  return (
    <>
      <h3>{p.name}</h3>
      <p>{p.tech}{p.dates && ` | ${p.dates}`}</p>
      {p.bullets.length > 0 && <ul>{p.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
      {p.link && <p><a className="icon-link" href={p.link} target="_blank" rel="noreferrer"><Icon path={github} />View on GitHub</a></p>}
    </>
  )
}

// TODO: add a screenshot or GIF for each project
function Projects() {
  const [query, setQuery] = useState('')
  const [openName, setOpenName] = useState<string | null>(null)
  const [hoverName, setHoverName] = useState<string | null>(null)
  const [size, setSize] = useState({ width: 0, content: 0 })
  const gridRef = useRef<HTMLUListElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const justToggled = useRef(false)

  const words = query.toLowerCase().split(/\s+/)
  const matches = projects.filter((p) => {
    const text = [p.name, p.tech, p.dates, ...p.bullets].join(' ').toLowerCase()
    return words.every((w) => text.includes(w))
  })
  const openIndex = matches.findIndex((p) => p.name === openName)

  useLayoutEffect(() => {
    const measure = () => {
      const width = gridRef.current!.clientWidth
      measureRef.current!.style.width = `${openSizes(width).big}px`
      setSize({ width, content: measureRef.current!.offsetHeight })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(gridRef.current!)
    observer.observe(measureRef.current!)
    return () => observer.disconnect()
  }, [])

  // The clicked button is replaced, so move keyboard focus to the one that takes its place
  const toggle = (index: number, name: string | null) => {
    justToggled.current = true
    flushSync(() => setOpenName(name))
    const cell = gridRef.current!.children[index]
    cell.querySelector('button')!.focus({ preventScroll: true })
    // With animations off there is no transition to wait for (see onTransitionEnd)
    if (document.documentElement.dataset.motion === 'off') {
      justToggled.current = false
      cell.scrollIntoView({ block: 'nearest' })
    }
  }

  // From all projects, not just the matches, so searching never changes it
  const height = gridHeight(projects.length, size.width, size.content)
  const cells = hexLayout(
    matches.length,
    openIndex,
    matches.findIndex((p) => p.name === hoverName),
    size.width,
    size.content,
    height,
  )

  return (
    <>
      <h2>Projects</h2>
      <input
        type="search"
        className="project-search"
        placeholder="Search projects, e.g. Python"
        aria-label="Search projects"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setHoverName(null)
        }}
      />
      {/* Hidden copies of every description, stacked, so the tallest one sets how much space to reserve */}
      <div className="hex-measure" ref={measureRef} aria-hidden="true">
        {projects.map((p) => <div className="hex-content" key={p.name}><Details project={p} /></div>)}
      </div>
      <ul className="hex-grid" ref={gridRef} style={{ height }}>
        {size.width > 0 && matches.map((p, i) => {
          const { x, y, width, height, cap } = cells[i]
          const isOpen = i === openIndex
          return (
            <li
              key={p.name}
              className={isOpen ? 'hex open' : 'hex'}
              tabIndex={-1}
              style={{
                width,
                height,
                transform: `translate(${x - width / 2}px, ${y - height / 2}px)`,
                '--cap': `${cap}px`,
              } as CSSProperties}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHoverName(p.name) }}
              onPointerLeave={() => setHoverName(null)}
              onKeyDown={(e) => { if (isOpen && e.key === 'Escape') toggle(i, null) }}
              onTransitionEnd={(e) => {
                // Focus marks the cell that was just opened or closed; keep that one in view
                if (justToggled.current && e.target === e.currentTarget && e.propertyName === 'width' && e.currentTarget.contains(document.activeElement)) {
                  justToggled.current = false
                  e.currentTarget.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
                }
              }}
            >
              {isOpen ? (
                <>
                  <button className="hex-close" onClick={() => toggle(i, null)}>&times; Close</button>
                  <div className="hex-content" style={{ width }}><Details project={p} /></div>
                </>
              ) : (
                <button className="hex-button" aria-expanded={false} onClick={() => toggle(i, p.name)}>
                  <strong>{p.name}</strong>
                  <span>{p.tech}</span>
                </button>
              )}
            </li>
          )
        })}
      </ul>
      <p role="status">{matches.length === 0 && 'No projects match your search.'}</p>
    </>
  )
}

export default Projects

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import './App.css'
import WireframeBG from './components/WireframeIcosahedron'
import ThemeToggle from './components/ThemeToggle'
import MotionToggle from './components/MotionToggle'
import About from './sections/About'
import Experience from './sections/Experience'
import Projects from './sections/Projects'
import Skills from './sections/Skills'
import Contact from './sections/Contact'
import { useMotion } from './utils/useMotion'

const sections = [
  { id: 'about', label: 'About Me', Section: About },
  { id: 'experience', label: 'Experience', Section: Experience },
  { id: 'projects', label: 'Projects', Section: Projects },
  { id: 'skills', label: 'Tech Skills', Section: Skills },
  { id: 'contact', label: 'Contact', Section: Contact },
]

// #root scrolls on desktop, .content on mobile (see App.css)
const getScroller = () => {
  const content = document.querySelector('.content')!
  return getComputedStyle(content).overflowY === 'auto' ? content : document.getElementById('root')!
}

// These clicks open a new tab or window, so this page stays where it is
const opensElsewhere = (e: MouseEvent) => e.ctrlKey || e.metaKey || e.shiftKey

function App() {
  const [paused, toggleMotion] = useMotion()
  const [active, setActive] = useState('about')

  // Where the last jump landed: 'jumping' until the browser has moved the page, null when there was none
  const landed = useRef<number | 'jumping' | null>(null)

  const jumpTo = (id: string) => {
    landed.current = 'jumping'
    setTimeout(() => { landed.current = getScroller().scrollTop })
    setActive(id)
  }

  useEffect(() => {
    const update = () => {
      const scroller = getScroller()
      const { scrollTop, scrollHeight, clientHeight } = scroller
      // Keep the section the visitor picked, even when it's too close to the end to reach the top, until they scroll
      if (landed.current === 'jumping' || landed.current === scrollTop) return
      landed.current = null
      // The marker slides from the top of the screen to the bottom as the page scrolls,
      // so every section gets highlighted whatever its height
      const progress = scrollTop / Math.max(1, scrollHeight - clientHeight)
      const marker = scroller.getBoundingClientRect().top + progress * clientHeight
      const current = sections.filter(
        ({ id }) => document.getElementById(id)!.getBoundingClientRect().top <= marker + 1
      ).at(-1)
      setActive(current?.id ?? 'about')
    }
    // The browser looks for the #section before React has rendered it, so jump there ourselves,
    // right after this render so the project grid has its height
    const linked = window.location.hash.slice(1)
    const jump = setTimeout(() => {
      if (!sections.some(({ id }) => id === linked)) return update()
      document.getElementById(linked)!.scrollIntoView()
      landed.current = getScroller().scrollTop
      setActive(linked)
    })
    // Capture, because scroll events don't bubble
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      clearTimeout(jump)
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div className="flex-container">
      <WireframeBG paused={paused} />
      <nav className="nav">
        <div className="nav-title">
          <h1>Welcome.</h1>
          <ThemeToggle />
          <MotionToggle paused={paused} onToggle={toggleMotion} />
        </div>
        <ul>
          {sections.map(({ id, label }) => (
            <li key={id}>
              <a className="navButton" href={`#${id}`} onClick={(e) => { if (!opensElsewhere(e)) jumpTo(id) }} aria-current={active === id ? 'location' : undefined}>
                &lt;&gt; {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <main className="content">
        {sections.map(({ id, Section }) => (
          <section key={id} id={id}><Section /></section>
        ))}
        <a className="secret-link" href="/retro.html">Secret Cool Shape Sandbox</a>
      </main>
    </div>
  )
}

export default App

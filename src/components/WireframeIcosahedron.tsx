import { useEffect, useRef } from 'react'
import { moveShapes, type Shape } from '../utils/drift'
import { addFrame, animate, drawScene, fitCanvas, FPS, points, type Scene } from '../utils/drawShapes'

// Sizes are a fraction of the smaller screen dimension
const SIZES = [0.5, 0.33]
const BEHIND_TEXT = 0.3
const TEXT = '.nav a, .nav h1, .content > section > :is(h2, h3, h4, p, ul:not(.hex-grid), dl)'

function WireframeBG({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Kept between effects, so pausing doesn't move the shapes
  const shapesRef = useRef<Shape[]>([])
  const sceneRef = useRef<Scene>({ trail: [], strength: 1 })

  useEffect(() => {
    const canvas = canvasRef.current!
    const scene = sceneRef.current
    const glow = scene.glow ??= SIZES.map(() => points.map(() => 1))
    let textLines: DOMRect[] = []
    let textAge = Infinity
    let width = 0
    let height = 0

    const findText = () => {
      const range = document.createRange()
      textLines = [...document.querySelectorAll(TEXT)].flatMap((element) => {
        range.selectNodeContents(element)
        return [...range.getClientRects()].filter((r) => r.bottom > 0 && r.top < height)
      })
    }

    const draw = (fade: number) => {
      scene.trail[0].forEach((shape, i) => shape.forEach(([x, y], dot) => {
        const behindText = textLines.some((r) => x > r.left - 4 && x < r.right + 4 && y > r.top && y < r.bottom)
        glow[i][dot] += ((behindText ? BEHIND_TEXT : 1) - glow[i][dot]) * fade
      }))
      drawScene(canvas, scene, 'vector')
    }

    const drawStill = () => {
      findText()
      draw(1)
    }

    const resize = () => {
      const { innerWidth, innerHeight } = window
      const small = Math.min(innerWidth, innerHeight)
      if (shapesRef.current.length === 0) {
        shapesRef.current = [
          { x: innerWidth * 0.5, y: innerHeight * 0.4, size: 0, heading: 0.6, angle: 0, kick: 0 },
          { x: innerWidth * 0.8, y: innerHeight * 0.75, size: 0, heading: 3.6, angle: 1, kick: 0 },
        ]
      } else if (width > 0) {
        // Keep the same relative spot on screen when the window changes size
        for (const s of shapesRef.current) {
          s.x *= innerWidth / width
          s.y *= innerHeight / height
        }
        scene.trail = []
      }
      width = innerWidth
      height = innerHeight
      shapesRef.current.forEach((s, i) => { s.size = small * SIZES[i] })
      fitCanvas(canvas, width, height)
      moveShapes(shapesRef.current, width, height, 0)
      if (scene.trail.length === 0) addFrame(scene, shapesRef.current)
      drawStill()
    }

    const step = (frames: number) => {
      textAge += frames
      if (textAge > 12) {
        findText()
        textAge = 0
      }
      moveShapes(shapesRef.current, width, height, frames)
      addFrame(scene, shapesRef.current)
      draw(1 - 0.9 ** frames)
    }

    resize()
    window.addEventListener('resize', resize)
    const stop = paused ? undefined : animate(FPS.vector, step)

    // While paused nothing redraws by itself, so follow scrolling and theme changes
    const systemTheme = window.matchMedia('(prefers-color-scheme: light)')
    const themeSwitch = new MutationObserver(drawStill)
    if (paused) {
      window.addEventListener('scroll', drawStill, true)
      systemTheme.addEventListener('change', drawStill)
      themeSwitch.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    }
    return () => {
      stop?.()
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', drawStill, true)
      systemTheme.removeEventListener('change', drawStill)
      themeSwitch.disconnect()
    }
  }, [paused])

  return <canvas ref={canvasRef} className="bg-canvas" aria-hidden="true" />
}

export default WireframeBG

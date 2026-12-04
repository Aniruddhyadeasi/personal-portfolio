import { useEffect, useRef, useState } from 'react'

/**
 * Put `mascot-gradient.mp4` in your `public/` folder.
 * The gradient is the pattern from the reference recording, recoloured to
 * #A0BDDB (light) and #080813 (dark), and it loops seamlessly.
 */
type Props = { size?: number; className?: string; src?: string }

const Mascot = ({ size = 120, className = '', src = '/mascot-gradient.mp4' }: Props) => {
  const stageRef = useRef<HTMLDivElement>(null)
  const faceRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [happy, setHappy] = useState(false)
  const [blink, setBlink] = useState(false)

  useEffect(() => {
    const video = videoRef.current!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) video.pause()
    else video.play().catch(() => {})

    // Cursor following: the pointer's offset from the mascot's centre, the same in
    // every direction (left / right / up / down), eased so it never jumps.
    let px = window.innerWidth / 2
    let py = window.innerHeight / 2
    let havePointer = false
    const onMove = (e: PointerEvent) => {
      px = e.clientX
      py = e.clientY
      havePointer = true
    }
    window.addEventListener('pointermove', onMove)

    let cx = 0
    let cy = 0
    let raf = 0
    const REACH = 320 // px of cursor distance at which the eyes reach ~76% of their travel
    const frame = () => {
      let tx = 0
      let ty = 0
      if (havePointer && stageRef.current) {
        const r = stageRef.current.getBoundingClientRect()
        const dx = px - (r.left + r.width / 2)
        const dy = py - (r.top + r.height / 2)
        const d = Math.hypot(dx, dy)
        if (d > 0.5) {
          const s = Math.tanh(d / REACH)
          tx = (dx / d) * s
          ty = (dy / d) * s
        }
      }
      cx += (tx - cx) * 0.12
      cy += (ty - cy) * 0.12
      const m = Math.min(1, Math.hypot(cx, cy))
      const face = faceRef.current
      if (face) {
        // the eyes travel up to 20% of the mascot's width in any direction
        face.style.transform = `translate(${cx * 20}%, ${cy * 20}%)`
        // and narrow a little near the edge, like they are turning around a sphere
        face.style.setProperty('--sx', String(1 - 0.28 * m * m))
        face.style.setProperty('--sy', String(1 - 0.14 * m * m))
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    // blinking
    let blinkTimer = 0
    const doBlink = () => {
      setBlink(true)
      window.setTimeout(() => setBlink(false), 140)
      blinkTimer = window.setTimeout(doBlink, 2200 + Math.random() * 3000)
    }
    blinkTimer = window.setTimeout(doBlink, 2000)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(blinkTimer)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  const smileTimer = useRef<number | undefined>(undefined)
  const smile = () => {
    setHappy(true)
    clearTimeout(smileTimer.current)
    smileTimer.current = window.setTimeout(() => setHappy(false), 1400)
  }

  // measured from the recording: eyes rest in the centre, 8.75% wide, 20% tall
  const eyeStyle = (left: string): React.CSSProperties => ({
    position: 'absolute',
    left,
    width: '8.75%',
    top: blink ? '49%' : happy ? '44%' : '40%',
    height: blink ? '3%' : happy ? '12%' : '20%',
    background: '#fff',
    borderRadius: happy ? '999px 999px 4px 4px' : '999px',
    transform: 'scale(var(--sx, 1), var(--sy, 1))',
    transition: 'height .12s ease, top .12s ease',
  })

  return (
    <div
      ref={stageRef}
      onPointerDown={smile}
      className={`relative isolate shrink-0 cursor-pointer ${className}`}
      style={{ width: size, height: size }}
    >
      <div
        className='absolute inset-0 overflow-hidden rounded-full bg-[#A0BDDB]'
        style={{ boxShadow: '0 30px 50px -20px rgba(8,8,19,.35)' }}
      >
        <video
          ref={videoRef}
          src={src}
          autoPlay
          muted
          loop
          playsInline
          preload='auto'
          className='pointer-events-none block h-full w-full object-cover'
        />
      </div>
      <div ref={faceRef} className='absolute inset-0 will-change-transform'>
        <div style={eyeStyle('34.6%')} />
        <div style={eyeStyle('56.6%')} />
        <div
          style={{
            position: 'absolute', left: '43%', top: '64%', width: '14%', height: '7%',
            borderBottom: `${Math.max(2, size / 85)}px solid #fff`, borderRadius: '0 0 999px 999px',
            opacity: happy ? 1 : 0, transition: 'opacity .2s',
          }}
        />
      </div>
    </div>
  )
}

export default Mascot
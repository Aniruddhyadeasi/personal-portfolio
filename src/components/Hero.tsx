import React, { useEffect, useRef } from 'react'
import SilkWaves from './SilkWaves'

// Put these two files in your /public folder (or change the paths)
const HERO_BG = './background2.png'
const PORTRAIT = './about.png'

// How much of the hero's width the whole name fills on desktop (1 = edge to edge)
const NAME_FILL = 0.82

// Tick ring (static)
const TICKS = 144
const ticks = Array.from({ length: TICKS }, (_, i) => ({
  angle: (360 / TICKS) * i,
  long: i % 6 === 0, // every 6th tick is a little longer
}))

type HeroVars = React.CSSProperties & {
  '--mx'?: string
  '--my'?: string
  '--px'?: number
  '--py'?: number
  '--p'?: number
}

const heroVars: HeroVars = { '--mx': '70%', '--my': '30%', '--px': 0.2, '--py': -0.2, '--p': 0 }

const Hero = () => {
  const rootRef = useRef<HTMLElement | null>(null)
  const nameRef = useRef<HTMLHeadingElement | null>(null)
  const nameTextRef = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // ---- Cursor light + depth (eased) ----
    let tx = 0.7, ty = 0.3, cx = 0.7, cy = 0.3
    let pointerRaf = 0
    let scrollRaf = 0

    const applyPointer = () => {
      cx += (tx - cx) * 0.07
      cy += (ty - cy) * 0.07
      root.style.setProperty('--mx', `${(cx * 100).toFixed(2)}%`)
      root.style.setProperty('--my', `${(cy * 100).toFixed(2)}%`)
      root.style.setProperty('--px', (cx - 0.5).toFixed(4))
      root.style.setProperty('--py', (cy - 0.5).toFixed(4))
      if (Math.abs(tx - cx) > 0.0005 || Math.abs(ty - cy) > 0.0005) {
        pointerRaf = requestAnimationFrame(applyPointer)
      } else {
        pointerRaf = 0
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = root.getBoundingClientRect()
      tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
      ty = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
      if (!pointerRaf) pointerRaf = requestAnimationFrame(applyPointer)
    }

    // ---- Scroll progress for the dissolve ----
    const updateScroll = () => {
      const r = root.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, -r.top / r.height))
      root.style.setProperty('--p', p.toFixed(4))
      scrollRaf = 0
    }
    const onScroll = () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScroll)
    }

    // ---- Fit the whole name to NAME_FILL of the hero width (desktop/tablet: one centred line) ----
    const fitName = () => {
      const h = nameRef.current
      const t = nameTextRef.current
      if (!h || !t) return
      if (window.innerWidth < 640) {
        h.style.fontSize = '' // phones: CSS sizing, name stacks in two lines
        return
      }
      h.style.fontSize = '100px'
      const textW = t.getBoundingClientRect().width
      if (textW > 0) h.style.fontSize = `${(100 * root.clientWidth * NAME_FILL) / textW}px`
    }

    updateScroll()
    fitName()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', fitName)
    if (document.fonts?.ready) document.fonts.ready.then(fitName)
    if (!reduceMotion) root.addEventListener('pointermove', onPointerMove)

    return () => {
      window.removeEventListener('resize', fitName)
      window.removeEventListener('scroll', onScroll)
      root.removeEventListener('pointermove', onPointerMove)
      cancelAnimationFrame(pointerRaf)
      cancelAnimationFrame(scrollRaf)
    }
  }, [])

  return (
    // Full bleed, one screen tall. The fixed nav floats over the top.
    <section
      ref={rootRef}
      className='hero-root relative isolate w-full min-h-screen overflow-hidden bg-[#06200a] text-white'
      style={heroVars}
    >
      <style>{`
        .hero-root {
          --iw: clamp(130px, min(15vw, 30vh), 290px);  /* portrait width  */
          --ih: calc(var(--iw) * 1.25);                 /* portrait height */
          --D: calc(var(--ih) * 2);                     /* tick-ring diameter */
          --edge: clamp(1rem, 3vw, 3rem);               /* gap to the screen edge */
        }
        @keyframes hero-drift-a {
          0%   { transform: translate3d(-2%, -1%, 0) scale(1.18) rotate(0deg); }
          100% { transform: translate3d(2%, 1.5%, 0) scale(1.28) rotate(1.5deg); }
        }
        @keyframes hero-drift-b {
          0%   { transform: translate3d(2%, 1%, 0) scale(1.25) scaleX(-1) rotate(0deg); }
          100% { transform: translate3d(-2%, -1.5%, 0) scale(1.15) scaleX(-1) rotate(-1.5deg); }
        }
        .hero-drift-a { animation: hero-drift-a 38s ease-in-out infinite alternate; }
        .hero-drift-b { animation: hero-drift-b 52s ease-in-out infinite alternate; }

        /* The whole name is ONE line, centred on the hero. The portrait sits in the very same
           grid cell, so it covers the middle of the name and both sides are equal, like the reference. */
        .hero-stage {
          display: grid;
          place-items: center;
          width: 100%;
        }
        .hero-name {
          grid-area: 1 / 1;
          font-size: 8vw; /* starting size; JS then fits it to NAME_FILL of the width */
          font-weight: 600;
          letter-spacing: -0.05em;
          line-height: 0.85;
          text-transform: uppercase;
          white-space: nowrap;
          text-align: center;
        }
        .hero-portrait { grid-area: 1 / 1; }

        /* Phones: a single line would be tiny, so the portrait goes on top and the name stacks below */
        @media (max-width: 639px) {
          .hero-root { --iw: clamp(130px, 42vw, 220px); --D: calc(var(--ih) * 1.7); }
          .hero-stage { row-gap: 1.2rem; }
          .hero-portrait { grid-area: 1 / 1; }
          .hero-name { grid-area: 2 / 1; font-size: 14vw; }
          .hero-first, .hero-last { display: block; }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-drift-a, .hero-drift-b { animation: none; }
        }
      `}</style>

      {/* ---------- BACKGROUND STACK ---------- */}
      <div
  aria-hidden='true'
  className='absolute -inset-[6%] -z-30 will-change-transform'
  style={{
    transform:
      'translate3d(calc(var(--px) * -28px), calc(var(--py) * -28px + var(--p) * 90px), 0)',
  }}
>
  <SilkWaves
    speed={0.8}
    grain={0.06}
    maxDpr={1.25}
    dark='#080813' 
    mid='#1c2a44' 
    light='#A0BDDB'
  />
</div>

      {/* Cursor-responsive light */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 -z-20 mix-blend-soft-light'
        style={{
          background:
            'radial-gradient(520px circle at var(--mx) var(--my), rgba(236,255,200,0.75), rgba(150,230,110,0.25) 40%, transparent 70%)',
        }}
      />

      {/* Dark scrim: evenly dark like the reference, a touch darker at the top (nav) and bottom */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 -z-10'
        style={{
          background: `
            linear-gradient(to bottom, rgba(3,22,6,0.5) 0%, rgba(3,22,6,0.3) 35%, rgba(3,22,6,0.3) 65%, rgba(3,22,6,0.55) 100%),
            radial-gradient(ellipse at center, rgba(3,22,6,0.25) 0%, rgba(3,22,6,0.45) 100%)
          `,
        }}
      />

      {/* Scroll transition: green dissolves into white */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-x-0 bottom-0 h-[70%] -z-[5] will-change-transform'
        style={{
          background:
            'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 60%, #ffffff 100%)',
          transform: 'translateY(calc((1 - var(--p)) * 100%))',
        }}
      />
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 -z-[5] bg-white'
        style={{ opacity: 'calc(var(--p) * var(--p))' }}
      />

      {/* ---------- CORNER MARKS (like the reference) ---------- */}
      {[
        'left-[var(--edge)] top-[24%]',
        'right-[var(--edge)] top-[24%]',
        'left-[var(--edge)] top-[76%]',
        'right-[var(--edge)] top-[76%]',
      ].map((pos) => (
        <span
          key={pos}
          aria-hidden='true'
          className={`pointer-events-none absolute text-[11px] font-medium tracking-widest text-white/55 ${pos}`}
        >
          //
        </span>
      ))}

      {/* ---------- TICK RING (static), centred behind the portrait ---------- */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2'
        style={{ width: 'var(--D)', height: 'var(--D)' }}
      >
        <svg viewBox='0 0 100 100' className='h-full w-full text-white/40'>
          {ticks.map((t) => (
            <line
              key={t.angle}
              x1='50'
              y1='0.8'
              x2='50'
              y2={t.long ? 4.2 : 3}
              stroke='currentColor'
              strokeWidth='0.2'
              strokeLinecap='round'
              transform={`rotate(${t.angle} 50 50)`}
            />
          ))}
        </svg>
      </div>

      {/* ---------- NAME + PORTRAIT ---------- */}
      <div className='absolute inset-0 flex items-center'>
        <div className='hero-stage'>
          <h1 ref={nameRef} className='hero-name'>
            <span ref={nameTextRef} className='inline-block'>
              <span className='hero-first'>Aniruddhya</span> <span className='hero-last'>Deasi</span>
            </span>
          </h1>

          {/* Portrait sits on top of the middle of the name, nudged up a little and drifting
              slightly with the cursor for depth. */}
          <div
            className='hero-portrait relative z-10 will-change-transform'
            style={{
              width: 'var(--iw)',
              height: 'var(--ih)',
              transform: 'translate3d(calc(var(--px) * 12px), calc(var(--py) * 12px - 12%), 0)',
            }}
          >
            <img
              src={PORTRAIT}
              alt='Aniruddhya Deasi'
              draggable={false}
              className='h-full w-full bg-[#0d2f12] object-cover shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]'
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
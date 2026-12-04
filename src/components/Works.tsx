import { useState } from 'react'

const works = [
  { name: 'Regal Bee', type: 'Logo Concept', img: './project1.jpg', href: '/work/regal-bee' },
  { name: 'Morva', type: 'Product Concept', img: './project2.jpg', href: '/work/morva' },
  { name: 'Project Three', type: 'Website', img: './project3.jpg', href: '/work/project-three' },
  { name: 'Project Four', type: 'Interface', img: './project4.jpg', href: '/work/project-four' },
  { name: 'Project Five', type: 'Branding', img: './project5.jpg', href: '/work/project-five' },
]

const N = works.length

// Fan geometry (all relative to the card width --w)
const STEP_X = 0.85   // horizontal distance between neighbouring cards
const DROP = 0.17     // how much cards fall away from the centre (grows with distance squared)
const TILT = 14       // degrees of rotation per step away from the centre

const Arrow = ({ flip = false }: { flip?: boolean }) => (
  <svg
    width='16'
    height='16'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    className={flip ? 'rotate-180' : ''}
  >
    <path d='M5 12h14M13 6l6 6-6 6' />
  </svg>
)

// Position of card i relative to the active one, wrapped into -2..2 (works for 5 cards)
const offsetOf = (i: number, active: number) => {
  let o = (i - active) % N
  if (o > N / 2) o -= N
  if (o < -N / 2) o += N
  return o
}

const Works = () => {
  const [active, setActive] = useState(2)
  const [cursor, setCursor] = useState({ x: 0, y: 0, show: false })

  const go = (dir: number) => setActive((a) => (a + dir + N) % N)

  const onMove = (e: React.MouseEvent) => {
    const overActive = (e.target as HTMLElement).closest('[data-view]') !== null
    setCursor({ x: e.clientX, y: e.clientY, show: overActive })
  }

  return (
    <section
      id='work'
      onMouseMove={onMove}
      onMouseLeave={() => setCursor((c) => ({ ...c, show: false }))}
      style={{ ['--w' as string]: 'clamp(150px, 16vw, 220px)' }}
      className='relative flex min-h-screen w-full flex-col gap-10 overflow-hidden bg-[#E4E4E4] px-6 pt-6 pb-10'
    >
      {/* Header */}
      <div className='relative z-20 flex items-start justify-between gap-8'>
        <h2 className='text-[15px] font-medium tracking-[-0.01em] text-[#30302E]'>( Featured works )</h2>
        <p className='max-w-[590px] text-right text-[15px] leading-[1.45] font-medium tracking-[-0.01em] text-[#30302E]'>
          A selection of self-directed work across interfaces, websites, branding, and product
          concepts. Each project explores a different approach to creating clear, thoughtful
          experiences.
        </p>
      </div>

      {/* Fan of cards */}
      <div className='relative flex-1 min-h-[calc(var(--w)*3.1)]'>
        {/* Dashed ring with rotating text */}
        <svg
          aria-hidden
          viewBox='0 0 600 600'
          className='pointer-events-none absolute bottom-0 left-1/2 z-0 w-[calc(var(--w)*2.7)] -translate-x-1/2 animate-[spin_60s_linear_infinite]'
        >
          <defs>
            <path id='ring' d='M300,300 m-232,0 a232,232 0 1,1 464,0 a232,232 0 1,1 -464,0' />
          </defs>
          <circle cx='300' cy='300' r='280' fill='none' stroke='#9a9a9a' strokeWidth='1' strokeDasharray='4 6' />
          {Array.from({ length: 6 }).map((_, i) => (
            <text key={i} fontSize='14' letterSpacing='5' fill='#9a9a9a' fontWeight='500'>
              <textPath href='#ring' startOffset={`${(i * 100) / 6}%`}>
                FEATURED WORKS ·
              </textPath>
            </text>
          ))}
        </svg>

        {works.map((w, i) => {
          const o = offsetOf(i, active)
          const isActive = o === 0
          return (
            <a
              key={w.name}
              href={w.href}
              {...(isActive ? { 'data-view': true } : {})}
              onClick={(e) => {
                if (!isActive) {
                  e.preventDefault()
                  setActive(i)
                }
              }}
              className='absolute left-1/2 top-[4%] block aspect-[3/4] w-[var(--w)] overflow-hidden rounded-[28px] bg-white shadow-[0_20px_40px_-18px_rgba(0,0,0,0.35)] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
              style={{
                zIndex: 10 - Math.abs(o),
                transform: `translate(calc(-50% + ${o * STEP_X} * var(--w)), calc(${o * o * DROP} * var(--w))) rotate(${o * TILT}deg)`,
              }}
            >
              <img src={w.img} alt={w.name} className='h-full w-full object-cover' draggable={false} />
              <span
                className={`absolute inset-x-3 bottom-3 rounded-full bg-white/90 px-4 py-2 text-[13px] font-medium text-[#30302E] backdrop-blur transition-opacity duration-500 ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              >
                {w.name} <span className='text-gray-800/50'>· {w.type}</span>
              </span>
            </a>
          )
        })}
      </div>

      {/* Controls */}
      <div className='relative z-20 flex items-center justify-between'>
        <a
          href='/work'
          className='flex w-fit items-center gap-2 rounded-md bg-[#F4F4F4] px-5 py-3 text-[14px] font-medium text-[#30302E] transition-colors hover:bg-white'
        >
          More works <Arrow />
        </a>

        <div className='flex items-center gap-2'>
          <button
            onClick={() => go(-1)}
            aria-label='Previous work'
            className='flex h-11 w-11 items-center justify-center rounded-full bg-[#F4F4F4] text-[#30302E] transition-colors hover:bg-white'
          >
            <Arrow flip />
          </button>
          <button
            onClick={() => go(1)}
            aria-label='Next work'
            className='flex h-11 w-11 items-center justify-center rounded-full bg-[#30302E] text-white transition-colors hover:bg-black'
          >
            <Arrow />
          </button>
        </div>

        <p className='w-[132px] text-right text-[14px] font-medium tabular-nums text-[#30302E]'>
          {String(active + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}
        </p>
      </div>

      {/* "View" cursor */}
      <div
        aria-hidden
        className='pointer-events-none fixed left-0 top-0 z-50 flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#FF8A5B] text-[13px] font-medium text-white transition-[opacity,scale] duration-200'
        style={{
          transform: `translate(${cursor.x - 27}px, ${cursor.y - 27}px)`,
          opacity: cursor.show ? 1 : 0,
          scale: cursor.show ? 1 : 0.4,
        }}
      >
        View
      </div>
    </section>
  )
}

export default Works
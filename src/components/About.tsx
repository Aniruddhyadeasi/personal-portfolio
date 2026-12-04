// Tick marks: 19 per side. The left side is a ")" arc and the right side is a "(" arc,
// both hugging the screen edges. Every tick lies along a ray from the middle of the
// section, so the top ones slant down toward the centre, the middle ones are flat and
// the bottom ones slant up. The arc is tall enough to run past the second heading.
const COUNT = 19        // ticks per side
const Y_TOP = 150       // y of the first tick (px from top of the section)
const Y_BOTTOM = 600    // y of the last tick - runs past the "Showcasing creativity" heading
const EDGE = 6          // distance of the first / last tick from the screen edge
const APEX = 130        // distance of the middle tick from the screen edge
const SOURCE_X = 600    // how far away (px) the ray source is, horizontally
const LEN = 16          // tick length

const Y_MID = (Y_TOP + Y_BOTTOM) / 2
const HALF = (Y_BOTTOM - Y_TOP) / 2
const K = (APEX - EDGE) / HALF ** 2

const ticks = Array.from({ length: COUNT }).map((_, i) => {
  const y = Y_TOP + (i * (Y_BOTTOM - Y_TOP)) / (COUNT - 1)
  const x = APEX - K * (y - Y_MID) ** 2
  const a = Math.atan2(Y_MID - y, SOURCE_X - x) // direction of the ray through this tick
  const hx = (Math.cos(a) * LEN) / 2
  const hy = (Math.sin(a) * LEN) / 2
  return { x1: x - hx, y1: y - hy, x2: x + hx, y2: y + hy }
})

// Drawn for the left edge; the right edge is the same SVG flipped.
const Ticks = ({ flip = false }: { flip?: boolean }) => (
  <svg
    aria-hidden='true'
    width='170'
    height={Y_BOTTOM + 40}
    viewBox={`0 0 170 ${Y_BOTTOM + 40}`}
    className={`pointer-events-none absolute top-0 hidden overflow-visible lg:block ${
      flip ? 'right-0 -scale-x-100' : 'left-0'
    }`}
  >
    {ticks.map((t, i) => (
      <line key={i} {...t} stroke='#c8c8c8' strokeWidth='1.6' />
    ))}
  </svg>
)

const About = () => {
  return (
    <section className='relative flex min-h-screen w-full flex-col items-center overflow-hidden bg-[#f9f9f9] px-6 pt-24 pb-32 text-[#0d0d0d]'>
      <Ticks />
      <Ticks flip />

      {/* Intro paragraph */}
      <p className='relative z-10 max-w-[620px] text-center text-[15px] font-bold uppercase leading-[1.15] tracking-[-0.04em] md:text-[18px]'>
        Hi! I'm a digital designer focused on turning innovative ideas into
        beautiful, user-friendly experiences. I aim to create designs that are
        both attractive and functional, ensuring seamless interactions while
        blending creativity with practicality.
      </p>

      {/* More about me button */}
      <a
        href='#about'
        className='relative z-10 mt-28 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-tight md:mt-32'
      >
        <span className='rounded-full bg-[#e4e4e4] px-4 py-3 transition-colors hover:bg-[#d6d6d6]'>
          More about me
        </span>
        <span className='flex h-9 w-9 items-center justify-center rounded-full bg-[#0d0d0d] text-white'>
          <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'>
            <path d='M5 12h14' />
            <path d='m13 6 6 6-6 6' />
          </svg>
        </span>
      </a>

      {/* Next heading */}
      <h2 className='relative z-10 mt-44 text-center text-[22px] font-bold uppercase leading-[1.02] tracking-[-0.04em] md:mt-52 md:text-[26px]'>
        Showcasing creativity
        <br />
        through every project
      </h2>
    </section>
  )
}

export default About
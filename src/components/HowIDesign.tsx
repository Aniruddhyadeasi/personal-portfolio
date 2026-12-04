import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Lightweight React integration without relying on the optional @gsap/react package.
const useGSAP = (
  callback: () => void,
  config?: {
    scope?: React.RefObject<HTMLElement | null>;
    dependencies?: unknown[];
  }
) => {
  useEffect(() => {
    const scope = config?.scope?.current ?? undefined;
    const context = gsap.context(callback, scope);
    return () => context.revert();
  }, config?.dependencies ?? []);
};

/**
 * How I design, rebuilt with the same storytelling pattern as Services:
 * a dashed SVG line connects each principle's number as you scroll past it
 * (stroke-dashoffset + mask trick), rows alternate image left / right, and
 * each row's image and text rise into place independently as it enters view.
 *
 * Two useGSAP hooks:
 * 1. Measures the number positions -> builds curve path strings -> state.
 * 2. Re-runs whenever those paths change: line-draw animation + row reveals.
 */

type Principle = {
  number: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  tint: string; // background colour shown until the image loads
  imageLeft: boolean;
};

// Drop your 3D renders into /public/images/how-i-design/ (240x300 works best)
const PRINCIPLES: Principle[] = [
  {
    number: "01",
    title: "Clarity",
    description:
      "Make the next action easy to understand. Good design should reduce hesitation without stripping away personality.",
    image: "/clarity.png",
    alt: "A hand pulling tangled blue cables into straight lines",
    tint: "#e2e5f2",
    imageLeft: false,
  },
  {
    number: "02",
    title: "Structure",
    description:
      "Turn complicated ideas into simple, connected systems that feel coherent from the first screen to the smallest detail.",
    image: "/structure.png",
    alt: "A glossy blue and orange sphere on a soft beige background",
    tint: "#ece3df",
    imageLeft: true,
  },
  {
    number: "03",
    title: "Character",
    description:
      "Give each product a visual identity that feels specific to its story, audience, and reason for existing.",
    image: "/character.png",
    alt: "A hand peeling an orange face from a row of blue busts",
    tint: "#cdd6ee",
    imageLeft: false,
  },
  {
    number: "04",
    title: "Usefulness",
    description:
      "Let real routines and constraints guide the design, so every choice supports something a person is actually trying to do.",
    image: "/usefulness.png",
    alt: "A blue hand placing a round object into an orange holder",
    tint: "#c9d5f0",
    imageLeft: true,
  },
  {
    number: "05",
    title: "Craft",
    description:
      "Carry the idea carefully from interface and identity into the final build. The finish should strengthen the concept, not decorate it.",
    image: "/craft.png",
    alt: "An orange hand stitching a blue bound book",
    tint: "#b9cbef",
    imageLeft: false,
  },
];

const HowIWork = () => {
  const containerRef = useRef<HTMLElement | null>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const numberRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const imageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const maskPathRefs = useRef<(SVGPathElement | null)[]>([]);

  const [svgBox, setSvgBox] = useState({ width: 0, height: 0 });
  const [segments, setSegments] = useState<string[]>([]);

  // Convert each number's viewport position into container-relative
  // coordinates (the space the SVG viewBox uses) and join them with curves.
  const measure = () => {
    const container = containerRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const anchors = numberRefs.current.map((el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        x: r.left + r.width / 2 - containerRect.left,
        top: r.top - containerRect.top,
        bottom: r.bottom - containerRect.top,
      };
    });

    const segs: string[] = [];
    for (let i = 0; i < anchors.length - 1; i++) {
      const from = anchors[i];
      const to = anchors[i + 1];
      if (!from || !to) continue;
      const midY = (from.bottom + to.top) / 2;
      segs.push(
        `M ${from.x},${from.bottom + 8} C ${from.x},${midY} ${to.x},${midY} ${to.x},${to.top - 8}`
      );
    }

    setSegments(segs);
    setSvgBox({ width: container.clientWidth, height: container.clientHeight });
  };

  useGSAP(() => {
    measure();
    const ro = new ResizeObserver(() => measure());
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  });

  useGSAP(
    () => {
      // --- Line-draw animation ---
      const maskPaths = maskPathRefs.current.filter(
        (p): p is SVGPathElement => Boolean(p)
      );

      if (maskPaths.length) {
        const lengths = maskPaths.map((p) => p.getTotalLength());
        maskPaths.forEach((p, i) => {
          gsap.set(p, { strokeDasharray: lengths[i], strokeDashoffset: lengths[i] });
        });

        const lineTl = gsap.timeline({
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 20%",
            end: "bottom 100%",
            scrub: 1.5, // slight lag so the line feels weighted, not snapped
          },
        });

        maskPaths.forEach((p) => {
          lineTl.to(p, { strokeDashoffset: 0, ease: "none" });
        });
      }

      // --- Per-row reveal ---
      // The number only fades (no y-offset) so the line's anchor points stay
      // exactly where they were measured.
      rowRefs.current.forEach((row, i) => {
        if (!row) return;
        const image = imageRefs.current[i];
        const text = textRefs.current[i];
        const number = numberRefs.current[i];

        gsap.set([image, text], { opacity: 0, y: 32 });
        gsap.set(number, { opacity: 0 });
        gsap.set(image, { scale: 1.06 });

        gsap
          .timeline({
            scrollTrigger: {
              trigger: row,
              start: "top 78%",
              toggleActions: "play none none none",
            },
          })
          .to(image, { opacity: 1, y: 0, scale: 1, duration: 1, ease: "power3.out" }, 0)
          .to(number, { opacity: 1, duration: 0.8, ease: "power2.out" }, 0.1)
          .to(text, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, 0.15);
      });

      ScrollTrigger.refresh();
    },
    { scope: containerRef, dependencies: [segments] }
  );

  return (
    <section
      id="how-i-work"
      ref={containerRef}
      aria-labelledby="hid-heading"
      className="relative min-h-screen bg-white px-[19px] pb-24 text-[#262626] antialiased"
    >
      {/* Connective line: thick invisible mask paths get their dashoffset
          animated; a thin dashed path is revealed through the mask. */}
      <div className="pointer-events-none absolute inset-0 z-0 hidden md:block">
        <svg
          className="h-full w-full"
          viewBox={`0 0 ${svgBox.width || 1} ${svgBox.height || 1}`}
        >
          <defs>
            <mask id="howIWorkMask">
              {segments.map((d, i) => (
                <path
                  key={i}
                  ref={(el) => {
                    maskPathRefs.current[i] = el;
                  }}
                  d={d}
                  fill="none"
                  stroke="white"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
              ))}
            </mask>
          </defs>

          {segments.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke="#262626"
              strokeWidth="1.5"
              strokeDasharray="6 10"
              strokeLinecap="round"
              mask="url(#howIWorkMask)"
              className="opacity-40"
            />
          ))}
        </svg>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="relative flex min-h-[170px] justify-start pt-[90px] md:min-h-[200px] md:justify-end md:pt-[52px]">
          <p className="absolute left-0 top-[72px] m-0 text-[15px] font-medium tracking-[-0.01em] md:top-[54px]">
            ( How I design )
          </p>
          <h2
            id="hid-heading"
            className="m-0 max-w-[600px] text-left text-[clamp(24px,2.4vw,33px)] font-medium leading-[1.12] tracking-[-0.025em] md:text-right"
          >
            Five principles I return to when shaping products, identities, and
            digital experiences.
          </h2>
        </div>

        {/* Principles */}
        <ol className="m-0 mx-auto mt-10 max-w-6xl list-none p-0">
          {PRINCIPLES.map((p, i) => (
            <li
              key={p.number}
              ref={(el) => {
                rowRefs.current[i] = el;
              }}
              className={`flex flex-col gap-8 py-12 md:min-h-[380px] md:items-center md:gap-20 ${
                p.imageLeft ? "md:flex-row" : "md:flex-row-reverse"
              }`}
            >
              {/* image */}
              <div
                ref={(el) => {
                  imageRefs.current[i] = el;
                }}
                className="aspect-[4/5] w-full max-w-[320px] overflow-hidden md:aspect-auto md:h-[300px] md:w-[240px] md:shrink-0"
                style={{ background: p.tint }}
              >
                <img
                  src={p.image}
                  alt={p.alt}
                  loading="lazy"
                  className="block h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>

              {/* number (line anchor) + title + description */}
              <div className="w-full md:flex-1">
                <span
                  ref={(el) => {
                    numberRefs.current[i] = el;
                  }}
                  className="inline-block text-[13px] font-medium text-[#8a8a8a]"
                >
                  {p.number}
                </span>
                <div
                  ref={(el) => {
                    textRefs.current[i] = el;
                  }}
                >
                  <h3 className="m-0 mt-3 text-[clamp(36px,3.4vw,46px)] font-normal leading-none tracking-[-0.035em]">
                    {p.title}
                  </h3>
                  <p className="m-0 mt-5 max-w-[420px] text-[14px] font-medium leading-[1.45] tracking-[-0.01em] md:text-[17px]">
                    {p.description}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowIWork;
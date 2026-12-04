

import React, { useEffect, useRef } from "react";

const CTA_LINKS = [
  { label: "Start a project", href: "/contact" },
  { label: "See selected works", href: "/work" },
];

const SITE_LINKS = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "Behance", href: "https://www.behance.net/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/" },
];

const linkClass =
  "w-fit text-[14px] font-medium leading-[22px] tracking-[-0.01em] text-white transition-opacity hover:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M2 8h11m0 0L8.5 3.5M13 8l-4.5 4.5"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Footer = () => {
  const footerRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLParagraphElement>(null);

  // The gradient on the big name slides as the footer scrolls into view
  useEffect(() => {
    const footer = footerRef.current;
    const name = nameRef.current;
    if (!footer || !name) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = footer.getBoundingClientRect();
      const progress = Math.min(
        1,
        Math.max(0, (window.innerHeight - rect.top) / rect.height)
      );
      name.style.backgroundPosition = `${progress * 100}% 0`;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      className="relative bg-[#050505] px-6 pb-8 pt-[100px] text-white antialiased"
    >
      {/* Call to action */}
      <div className="grid grid-cols-1 gap-10 md:grid-cols-[50.9%_1fr]">
        <h2 className="m-0 text-[clamp(32px,3vw,42px)] font-normal leading-[0.95] tracking-[-0.03em]">
          Let’s build
          <br />
          something together.
        </h2>

        <ul className="m-0 mt-0 list-none p-0 md:-mt-[2px]">
          {CTA_LINKS.map((item) => (
            <li key={item.label} className="border-b border-[#2e2e2e]">
              <a
                href={item.href}
                className="group flex h-[76px] items-center justify-between text-[15px] font-medium tracking-[-0.01em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
              >
                {item.label}
                <span className="flex h-[42px] w-11 items-center justify-center rounded-[3px] bg-white text-[#262626] transition-transform group-hover:translate-x-1">
                  <Arrow />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Big name */}
      <p
        ref={nameRef}
        aria-hidden="true"
        className="m-0 mt-24 select-none whitespace-nowrap bg-[linear-gradient(90deg,#A0BDDB_0%,#5B7DB5_50%,#A0BDDB_100%)] bg-[length:200%_100%] bg-clip-text pb-[0.12em] text-[13vw] font-normal leading-[0.9] tracking-[-0.03em] text-transparent md:mt-36"
      >
        Aniruddhya Deasi
      </p>
      <span className="sr-only">Aniruddhya Deasi</span>

      {/* Info columns */}
      <div className="mt-24 grid grid-cols-1 gap-10 md:mt-36 md:grid-cols-[50.9%_25.5%_1fr] md:gap-0">
        <address className="flex flex-col not-italic">
          <span className="text-[14px] font-medium leading-[22px] tracking-[-0.01em]">
            Location
          </span>
          <span className="text-[14px] font-medium leading-[22px] tracking-[-0.01em]">
            Kolkata, West Bengal
          </span>
          <span className="text-[14px] font-medium leading-[22px] tracking-[-0.01em]">
            India
          </span>
        </address>

        <nav aria-label="Footer" className="flex flex-col">
          {SITE_LINKS.map((l) => (
            <a key={l.label} href={l.href} className={linkClass}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-col">
          {SOCIAL_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>

      {/* Legal row */}
      <div className="mt-20 grid grid-cols-1 gap-2 text-[14px] font-medium leading-[22px] tracking-[-0.01em] md:mt-28 md:grid-cols-[50.9%_1fr] md:gap-0">
        <p className="m-0">© Aniruddhya Deasi 2026</p>
        <a href="/privacy" className={linkClass}>
          Privacy Notice
        </a>
      </div>
    </footer>
  );
};

export default Footer;
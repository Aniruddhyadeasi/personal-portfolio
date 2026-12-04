

import React, { useEffect, useState } from "react";

const MY_TIMEZONE = "Asia/Kolkata";

const formatTime = (timeZone?: string) =>
  new Date().toLocaleTimeString("en-GB", { timeZone, hour12: false });

const formatOffset = () => {
  const total = -new Date().getTimezoneOffset();
  const sign = total >= 0 ? "+" : "-";
  const abs = Math.abs(total);
  const h = Math.floor(abs / 60);
  const m = String(abs % 60).padStart(2, "0");
  return `GMT${sign}${h}:${m}`;
};

const CTA = () => {
  // null until mounted, so server and client markup match
  const [times, setTimes] = useState<{
    yours: string;
    mine: string;
    offset: string;
  } | null>(null);

  useEffect(() => {
    const tick = () =>
      setTimes({
        yours: formatTime(),
        mine: formatTime(MY_TIMEZONE),
        offset: formatOffset(),
      });
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      aria-labelledby="contact-heading"
      className="relative flex min-h-screen flex-col justify-between bg-[#050505] px-6 pb-[70px] pt-[110px] text-white antialiased"
    >
      {/* Message + call to action */}
      <div className="mx-auto flex max-w-[760px] flex-col items-center text-center">
        <h2
          id="contact-heading"
          className="m-0 text-[clamp(30px,3.3vw,44px)] font-normal leading-[1.1] tracking-[-0.03em]"
        >
          Logic is shared.{" "}
          <span className="bg-[linear-gradient(90deg,#A0BDDB_0%,#5B7DB5_100%)] bg-clip-text text-transparent">
            Instinct is personal.
          </span>
        </h2>

        <p className="m-0 mt-6 max-w-[570px] text-[16px] leading-[1.45] tracking-[-0.01em] text-[#bdbdbd]">
          Good design needs both: reasoning that holds up and a point of view
          that can’t be copied. I bring careful structure, visual sensitivity,
          and an instinct for what can make each project feel unmistakably its
          own.
        </p>

        <a
          href="/contact"
          className="mt-10 inline-flex h-[42px] items-center gap-2.5 rounded-[3px] bg-white px-5 text-[14px] font-medium tracking-[-0.01em] text-[#262626] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Let’s talk
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M2 8h11m0 0L8.5 3.5M13 8l-4.5 4.5"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>

      {/* Live clocks */}
      <div className="mt-24 flex flex-col gap-2 text-[13px] font-medium tracking-[-0.01em] sm:flex-row sm:justify-between">
        <p className="m-0 tabular-nums">
          Your timezone ({times?.offset ?? "GMT"}) {times?.yours ?? "--:--:--"}
        </p>
        <p className="m-0 tabular-nums">
          My timezone (IST) {times?.mine ?? "--:--:--"}
        </p>
      </div>
    </section>
  );
};

export default CTA;
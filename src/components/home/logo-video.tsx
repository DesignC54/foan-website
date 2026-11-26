"use client";

import { useEffect, useState } from "react";

// A muted, looping clip inside the yellow "oa" of the hero logo. The video is
// cut to the letters with a CSS mask (an "oa"-only SVG whose viewBox is the
// letters' bounds), so it scales with the logo at every breakpoint. The logo
// underneath keeps its gradient "oa"; it shows while the clip loads, when no
// clip is set in Sanity, and when the visitor prefers reduced motion.

const MASK = "/images/home/hero-oa.svg";

export function LogoVideo({ src }: { src?: string }) {
  const [motionOk, setMotionOk] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionOk(!mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (!src || !motionOk) return null;

  return (
    <video
      src={src}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden
      tabIndex={-1}
      onCanPlay={() => setReady(true)}
      className={`pointer-events-none absolute object-cover transition-opacity duration-700 ${
        ready ? "opacity-100" : "opacity-0"
      }`}
      style={{
        // "oa" bounds as % of the 565.163 × 290 logo artwork.
        left: "18.013%",
        top: "44.724%",
        width: "53.259%",
        height: "55.517%",
        maskImage: `url(${MASK})`,
        WebkitMaskImage: `url(${MASK})`,
        maskSize: "100% 100%",
        WebkitMaskSize: "100% 100%",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
      }}
    />
  );
}

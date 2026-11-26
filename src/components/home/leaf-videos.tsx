"use client";

import { useEffect, useState } from "react";
import type { LeafVideos as Sources } from "@/lib/cms";

// The yellow "oa" and the two leaves above the "n" of the hero logo, each
// playing a muted clip. Each video is cut to its shape with a CSS mask (a
// shape-only SVG whose viewBox is the shape's bounds), so it scales with the
// logo at every breakpoint. The logo underneath keeps its solid colours; they
// show while a clip loads, when none is set in Sanity, and when the visitor
// prefers reduced motion.

const leaves = [
  {
    key: "oa",
    mask: "/images/home/hero-oa.svg",
    box: { left: "18.013%", top: "44.724%", width: "53.259%", height: "55.517%" },
  },
  {
    key: "lime",
    mask: "/images/home/hero-leaf-lime.svg",
    // Leaf bounds as % of the 565.163 × 290 logo artwork.
    box: { left: "65.291%", top: "4.828%", width: "19.11%", height: "41.034%" },
  },
  {
    key: "yellow",
    mask: "/images/home/hero-leaf-yellow.svg",
    box: { left: "82.419%", top: "3.552%", width: "15.748%", height: "34.31%" },
  },
] as const;

export function LeafVideos({ sources }: { sources: Sources }) {
  const [motionOk, setMotionOk] = useState(false);
  const [ready, setReady] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionOk(!mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (!motionOk) return null;

  return leaves.map(({ key, mask, box }) => {
    const src = sources[key];
    if (!src) return null;
    return (
      <video
        key={key}
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden
        tabIndex={-1}
        onCanPlay={() => setReady((r) => ({ ...r, [key]: true }))}
        className={`pointer-events-none absolute object-cover transition-opacity duration-700 ${
          ready[key] ? "opacity-100" : "opacity-0"
        }`}
        style={{
          ...box,
          maskImage: `url(${mask})`,
          WebkitMaskImage: `url(${mask})`,
          maskSize: "100% 100%",
          WebkitMaskSize: "100% 100%",
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
        }}
      />
    );
  });
}

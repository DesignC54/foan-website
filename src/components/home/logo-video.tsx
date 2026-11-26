"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

// What plays inside the yellow "oa" of the hero logo, on a loop:
//   video → house reel (the five companies, each on its brand card) → video …
// While the video loads, the logo keeps its gradient "oa". With no video set
// in Sanity, or if the browser will not play it, the reel loops on its own. Everything is cut to the letters with a CSS mask (an
// "oa"-only SVG whose viewBox is the letters' bounds), so it scales with the
// logo at every breakpoint. With reduced motion, nothing renders and the
// logo keeps its gradient "oa".

const MASK = "/images/home/hero-logo-animated-mask.svg";
const CARD_MS = 2600; // time each house holds the "oa"
const SLIDE_MS = 700; // push transition between cards

const attr = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

type House = {
  name: string;
  card: string; // background
  logo: React.ReactNode;
  /** Blend the logo onto its card: "screen" drops a black artwork box,
   *  "multiply" drops a white one. */
  blend?: "screen" | "multiply";
};

// Logos are centred and kept to the middle ~34% so the letter holes (at
// ~27% and ~73% across) never cut them.
const houses: House[] = [
  {
    name: "C54News",
    card: "bg-c54-blue",
    logo: (
      <Image
        src="/images/site/c54news-logo.png"
        alt=""
        width={1505}
        height={1588}
        sizes="120px"
        className="h-[52%] w-auto"
      />
    ),
  },
  {
    name: "F1 Digital",
    card: "bg-neutral-950",
    logo: (
      <Image
        src="/images/site/logo-f1-digital.webp"
        alt=""
        width={320}
        height={133}
        sizes="200px"
        className="w-[34%]"
      />
    ),
  },
  {
    name: "FOANL",
    // Pale lime, not white, so the "oa" still reads against the white f and n.
    card: "bg-lime-200",
    blend: "multiply", // the artwork has a white box
    logo: (
      <Image
        src="/images/site/logo-foanl.webp"
        alt=""
        width={320}
        height={139}
        sizes="200px"
        className="w-[34%]"
      />
    ),
  },
  {
    name: "AfrixxStreams",
    card: "bg-black",
    logo: (
      <Image
        src="/images/site/logo-afrixxstreams.webp"
        alt=""
        width={320}
        height={110}
        sizes="200px"
        className="w-[34%]"
      />
    ),
  },
  {
    name: "Future One Studios",
    card: "bg-[linear-gradient(138.87deg,#3b0b8c_14.286%,#c026d3_85.714%)]",
    // The artwork sits on a black square: screen-blend drops the black so
    // the logo lands on the brand gradient. The logo is the middle half of
    // the square, so a 68%-wide square gives a ~34%-wide logo.
    blend: "screen",
    logo: (
      <Image
        src="/images/site/logo-future-one-studios.webp"
        alt=""
        width={600}
        height={600}
        sizes="300px"
        className="w-[68%] max-w-none"
      />
    ),
  },
];

export function LogoVideo({ src, poster }: { src?: string; poster?: string }) {
  const [motionOk, setMotionOk] = useState(true);
  const [phase, setPhase] = useState<"reel" | "video">(src ? "video" : "reel");
  const [card, setCard] = useState(0);
  // Set when the browser refuses to play (e.g. iPhone Low Power Mode,
  // Android data saver): from then on the reel loops on its own.
  const [blocked, setBlocked] = useState(false);
  const holderRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Restart the video from code (after the reel). If the browser refuses,
  // stay on the reel.
  const tryPlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {
      setBlocked(true);
      setCard(0);
      setPhase("reel");
    });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionOk(!mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // The <video> is written into the server HTML (see below), so it starts
  // loading and playing before React loads. Here we just hook into it.
  useEffect(() => {
    const v = holderRef.current?.querySelector("video") ?? null;
    videoRef.current = v;
    if (!v) return;
    if (!motionOk) {
      v.pause();
      return;
    }
    const onPlaying = () => setPhase("video");
    const onEnded = () => {
      setCard(0);
      setPhase("reel");
    };
    const onError = () => {
      setBlocked(true);
      onEnded();
    };
    v.addEventListener("playing", onPlaying);
    v.addEventListener("ended", onEnded);
    v.addEventListener("error", onError);
    if (v.paused) tryPlay(); // autoplay did not kick in on its own
    // Not playing after 5 s (very slow network): show the reel meanwhile;
    // the video takes over as soon as it plays.
    const t = setTimeout(() => {
      if (v.paused) setPhase("reel");
    }, 5000);
    return () => {
      clearTimeout(t);
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("ended", onEnded);
      v.removeEventListener("error", onError);
    };
  }, [motionOk, src, tryPlay]);

  // Reel (after the video): step through the houses; after the last one,
  // restart the video (it takes over once it is actually playing) and run
  // the reel again meanwhile, in case it does not start.
  useEffect(() => {
    if (!motionOk || phase !== "reel") return;
    const t = setTimeout(() => {
      if (card < houses.length - 1) return setCard(card + 1);
      if (src && !blocked && videoRef.current) {
        videoRef.current.currentTime = 0;
        tryPlay();
      }
      setCard(0);
    }, CARD_MS);
    return () => clearTimeout(t);
  }, [motionOk, phase, card, src, blocked, tryPlay]);

  // Raw HTML so the muted / playsinline / autoplay attributes are in the
  // server response: mobile browsers only autoplay with the muted
  // *attribute*, which React never writes. The poster (the first frame)
  // fills the "oa" the moment the page paints. React leaves this alone.
  const videoHtml = src
    ? `<video src="${attr(src)}"${poster ? ` poster="${attr(poster)}"` : ""} autoplay muted playsinline preload="auto" tabindex="-1" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video>`
    : "";

  return (
    <div
      aria-hidden
      // Reduced motion: hidden by CSS from the first paint, before JS runs.
      className="pointer-events-none absolute overflow-hidden motion-reduce:hidden"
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
    >
      {src && (
        <div
          ref={holderRef}
          className="absolute inset-0"
          dangerouslySetInnerHTML={{ __html: videoHtml }}
        />
      )}

      {/* House reel: cards push in from the right, the logo settles from a
          slight zoom. Hidden (faded) while the video plays. */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          phase === "reel" ? "opacity-100" : "opacity-0"
        }`}
      >
        {houses.map((h, i) => {
          // Positions loop: the showing card is 0, the one just shown is -1
          // (left), every other card waits on the right (+1).
          const n = houses.length;
          const rel = (i - card + n) % n;
          const offset = rel === 0 ? 0 : rel === n - 1 ? -1 : 1;
          return (
            <div
              key={h.name}
              className={`absolute inset-0 ${h.card}`}
              style={{
                transform: `translateX(${offset * 100}%)`,
                // Only the card leaving and the card arriving animate; the
                // rest jump back to the right unseen.
                transition:
                  offset === 0 || offset === -1
                    ? `transform ${SLIDE_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`
                    : "none",
              }}
            >
              {/* Only the logo zooms, so the card never spills into view. */}
              <div
                className={`grid size-full place-items-center ${
                  h.blend === "screen"
                    ? "mix-blend-screen"
                    : h.blend === "multiply"
                      ? "mix-blend-multiply"
                      : ""
                }`}
                style={{
                  transform: offset === 0 ? "scale(1)" : "scale(1.12)",
                  transition: `transform ${CARD_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
                }}
              >
                {h.logo}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

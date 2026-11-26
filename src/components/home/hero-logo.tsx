import { preload } from "react-dom";
import { LogoVideo } from "./logo-video";

// The big FOAN logo in the homepage hero, in one of two styles:
//
//   "original" — the formal logo, exactly as everywhere else
//                (/images/home/hero-logo.svg).
//   "animated" — the logo with smaller holes in the "o" and "a", and the
//                "oa" playing the video and the house reel
//                (/images/home/hero-logo-animated.svg + <LogoVideo>).
//
// The style is picked in Sanity (Homepage › Hero logo). To go back to the
// original for good, set it to "Original" there, or pass style="original"
// from the Hero. Everything animated lives in this file, logo-video.tsx and
// the two hero-logo-animated*.svg files, so it can be removed in one go.

export type HeroLogoStyle = "original" | "animated";

export function HeroLogo({
  style,
  video,
  poster,
}: {
  style: HeroLogoStyle;
  video?: string;
  poster?: string;
}) {
  if (style === "original") {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- logo artwork
      <img
        src="/images/home/hero-logo.svg"
        alt="FOAN Group"
        width={565.163}
        height={290}
        className="size-full"
      />
    );
  }

  // Fetch the poster first thing (a <link rel="preload"> in the <head>),
  // so the "oa" is filled the moment the logo appears.
  if (video && poster) preload(poster, { as: "image", fetchPriority: "high" });

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- logo artwork */}
      <img
        src="/images/home/hero-logo-animated.svg"
        alt="FOAN Group"
        width={565.163}
        height={290}
        className="size-full"
      />
      <LogoVideo src={video} poster={poster} />
    </>
  );
}

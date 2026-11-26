import { defineField, defineType } from "sanity";
import { HomeIcon } from "@sanity/icons/Home";

const logoVideo = (name: string, title: string, shape: string) =>
  defineField({
    name,
    title,
    description: `Plays inside the ${shape} of the FOAN logo in the homepage hero, muted and on loop. Use a short MP4 (5–15 s, under 4 MB, 720p is plenty). Leave empty to show the plain colour.`,
    type: "file",
    options: { accept: "video/mp4,video/webm" },
  });

// Homepage hero → / (one document, opened from the sidebar)
export const homepage = defineType({
  name: "homepage",
  title: "Homepage",
  type: "document",
  icon: HomeIcon,
  fields: [
    logoVideo("oaVideo", "“oa” video", "yellow “oa” letters"),
    logoVideo("leafVideoLime", "Lime leaf video", "lime (left) leaf"),
    logoVideo("leafVideoYellow", "Yellow leaf video", "yellow (right) leaf"),
  ],
  preview: { prepare: () => ({ title: "Homepage" }) },
});

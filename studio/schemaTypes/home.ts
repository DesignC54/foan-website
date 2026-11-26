import { defineField, defineType } from "sanity";
import { HomeIcon } from "@sanity/icons/Home";

const leafVideo = (name: string, title: string, leaf: string) =>
  defineField({
    name,
    title,
    description: `Plays inside the ${leaf} leaf of the FOAN logo, muted and on loop. Use a short MP4 (5–15 s, under 4 MB, 720p is plenty). Leave empty to show the plain ${leaf} leaf.`,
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
    leafVideo("leafVideoLime", "Lime leaf video", "lime (left)"),
    leafVideo("leafVideoYellow", "Yellow leaf video", "yellow (right)"),
  ],
  preview: { prepare: () => ({ title: "Homepage" }) },
});

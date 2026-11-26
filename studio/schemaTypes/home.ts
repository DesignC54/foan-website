import { defineField, defineType } from "sanity";
import { HomeIcon } from "@sanity/icons/Home";

// Homepage hero → / (one document, opened from the sidebar)
export const homepage = defineType({
  name: "homepage",
  title: "Homepage",
  type: "document",
  icon: HomeIcon,
  fields: [
    defineField({
      name: "heroLogoStyle",
      title: "Hero logo",
      description:
        "Animated: the “oa” plays the video below, then the five company logos. Original: the formal FOAN logo, no motion.",
      type: "string",
      options: {
        list: [
          { title: "Animated", value: "animated" },
          { title: "Original", value: "original" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "animated",
    }),
    defineField({
      name: "oaVideo",
      title: "“oa” video",
      description:
        "Plays inside the yellow “oa” of the animated logo, muted, before the company logos. MP4, about 800 × 430, up to ~60 s and ~6 MB. Leave empty to show only the company logos.",
      type: "file",
      options: { accept: "video/mp4,video/webm" },
      hidden: ({ document }) => document?.heroLogoStyle === "original",
    }),
    defineField({
      name: "oaPoster",
      title: "“oa” video poster",
      description:
        "The video’s first frame as an image. It fills the “oa” the instant the page opens, before the video starts, so there is no blank moment. Change it whenever the video changes.",
      type: "image",
      hidden: ({ document }) => document?.heroLogoStyle === "original",
    }),
  ],
  preview: { prepare: () => ({ title: "Homepage" }) },
});

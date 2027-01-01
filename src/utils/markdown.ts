import { rehypeAccessibleEmojis } from "rehype-accessible-emojis";
import rehypeExternalLinksPlugin from "rehype-external-links";
import rehypePrettyCodePlugin from "rehype-pretty-code";
import rehypeSlugPlugin from "rehype-slug";

import type { RehypePlugins, RemarkPlugins } from "astro";

import type { Options as RehypeExternalLinksOptions } from "rehype-external-links";
import type { Options as RehypePrettyCodeOptions } from "rehype-pretty-code";
import { codeTheme } from "./code-theme";
import { remarkRemarks } from "./remark.mjs";
import { rehypeLazyImages } from "./rehype-lazy-images";
import { rehypeNotes } from "./rehype-notes";
import { rehypeParts } from "./rehype-parts";

// Note: Ordering of plugins DOES matter
export const rehypePlugins: RehypePlugins = [
	// Footnotes beside the text, before headings are numbered
	rehypeNotes,

	// Add slug to headings
	rehypeSlugPlugin,

	// Mark the headings that open a part
	rehypeParts,

	// Add syntax highlighting to code blocks
	[
		rehypePrettyCodePlugin,
		{
			theme: codeTheme,
		} satisfies RehypePrettyCodeOptions,
	],

	// Add aria labels to emojis
	// @ts-expect-error The types for this plugin are old & out of date
	rehypeAccessibleEmojis,

	// Open external links in new tab
	[
		rehypeExternalLinksPlugin,
		{
			target: "_blank",
			rel: ["noopener", "noreferrer"],
		} satisfies RehypeExternalLinksOptions,
	],

	// Add lazy loading to images for performance
	[
		rehypeLazyImages,
		{
			skipFirst: 1, // Don't lazy load first image (above the fold)
			prioritizeFirst: true, // Add fetchpriority to first image
		},
	],
];

export const remarkPlugins: RemarkPlugins = [remarkRemarks];

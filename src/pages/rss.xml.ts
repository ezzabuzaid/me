import { getCollection } from "astro:content";
import rss from "@astrojs/rss";

import { SITE_DESCRIPTION, SITE_TITLE, AUTHOR } from "~/constants";
import { filterPosts } from "~/utils/content";

import type { RSSFeedItem } from "@astrojs/rss";
import type { APIRoute } from "astro";

export const prerender = true;

export const GET: APIRoute = async (context) => {
  const posts = await getCollection("posts", filterPosts({ archived: true }));

  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.site as URL,
    trailingSlash: false,
    customData: `
			<language>en-us</language>
			<managingEditor>${AUTHOR.email} (${AUTHOR.name})</managingEditor>
			<webMaster>${AUTHOR.email} (${AUTHOR.name})</webMaster>
			<copyright>Copyright ${new Date().getFullYear()}, ${AUTHOR.name}</copyright>
			<category>Technology</category>
			<category>Software Development</category>
			<category>Programming</category>
			<generator>Astro RSS</generator>
			<docs>https://blogs.law.harvard.edu/tech/rss</docs>
			<ttl>60</ttl>
		`,
    items: posts
      .sort(
        (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf(),
      )
      .map((post): RSSFeedItem => {
        return {
          title: post.data.title,
          description: post.data.description,
          link: new URL(`/posts/${post.id}`, context.site).href,
          pubDate: post.data.publishedAt,
          author: `${AUTHOR.email} (${AUTHOR.name})`,
          categories: ["Technology", "Programming", "Software Development"],
          customData: `
						<source url="${new URL(`/posts/${post.id}`, context.site).href}">${SITE_TITLE}</source>
						<guid isPermaLink="true">${new URL(`/posts/${post.id}`, context.site).href}</guid>
					`,
        };
      }),
  });
};

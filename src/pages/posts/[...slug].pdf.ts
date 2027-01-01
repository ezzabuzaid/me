import { getContainerRenderer } from "@astrojs/mdx/container-renderer";
import { loadRenderers } from "astro:container";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { getCollection, render } from "astro:content";

import { filterPosts } from "~/utils/content";
import { renderPdf } from "~/utils/pdf";

import type { APIRoute, InferGetStaticPropsType } from "astro";

// biome-ignore lint/nursery/useExplicitType: Inferred return type
export async function getStaticPaths() {
  const posts = await getCollection("posts", filterPosts({ archived: true }));
  return posts.map((post) => ({
    params: { slug: post.id },
    props: { post },
  }));
}

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export const GET: APIRoute<Props> = async ({ props: { post } }) => {
  const { Content } = await render(post);
  const container = await AstroContainer.create({
    renderers: await loadRenderers([getContainerRenderer()]),
  });
  const pdf = await renderPdf(post, await container.renderToString(Content));
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf" },
  });
};

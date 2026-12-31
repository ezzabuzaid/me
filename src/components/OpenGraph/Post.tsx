import type { CollectionEntry } from "astro:content";
import type { JSX } from "preact/jsx-runtime";

import { OGCard } from "./Card";

export function OGPost({
  post,
}: {
  post: CollectionEntry<"posts">;
}): JSX.Element {
  const { title, description } = post.data;
  return (
    <OGCard
      title={title}
      titleSize={title.length > 45 ? 72 : 92}
      description={description}
    />
  );
}

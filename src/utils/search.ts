/** Where a post mentions what the reader typed. */
export interface Mention {
  /** The section that mentions it most. */
  href: string;
  /** Its words as HTML from Pagefind: text, with each match in a <mark>. */
  excerpt: string;
}

interface Pagefind {
  /** Null when a newer search has started. */
  debouncedSearch(
    query: string,
    options: object,
    wait: number,
  ): Promise<{ results: { data(): Promise<PagefindPage> }[] } | null>;
}

interface PagefindPage {
  url: string;
  excerpt: string;
  sub_results: { url: string; excerpt: string; locations: number[] }[];
}

let pagefind: Promise<Pagefind> | undefined;

/**
 * With no match for a word, Pagefind answers with pages that share its first
 * letters, down to one. A reader's word has to be in the text, or a word with
 * the same stem ("searching" for "search").
 */
function mentions({ excerpt }: PagefindPage, query: string): boolean {
  const marked = [...excerpt.matchAll(/<mark>(.*?)<\/mark>/g)].map(
    ([, word = ""]) => word.toLocaleLowerCase(),
  );
  return query
    .split(/\s+/)
    .some((term) =>
      marked.some(
        (word) =>
          word.includes(term) || (word.length > 2 && term.startsWith(word)),
      ),
    );
}

/**
 * Searches the text of every post, by the address of the post. The index is
 * made from the built pages (astro-pagefind) and loads with the first search.
 */
export async function searchPosts(
  query: string,
): Promise<Map<string, Mention> | null> {
  const index = "/pagefind/pagefind.js";
  pagefind ??= import(/* @vite-ignore */ index) as Promise<Pagefind>;
  const found = await (await pagefind).debouncedSearch(query, {}, 150);
  if (!found) return null;
  const pages = await Promise.all(found.results.map((result) => result.data()));
  return new Map(
    pages
      .filter((page) => mentions(page, query))
      .map(({ url, excerpt, sub_results }) => {
        const [best] = sub_results.toSorted(
          (a, b) => b.locations.length - a.locations.length,
        );
        return [
          url.replace(/\/$/, ""),
          best
            ? { href: best.url, excerpt: best.excerpt }
            : { href: url, excerpt },
        ];
      }),
  );
}

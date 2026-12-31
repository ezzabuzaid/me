import type { JSX } from "preact/jsx-runtime";

import { SITE_DESCRIPTION } from "~/constants";

import { OGCard } from "./Card";

export function OGHome(): JSX.Element {
  return (
    <OGCard
      title="Ezz Abuzaid"
      titleSize={112}
      description={SITE_DESCRIPTION}
    />
  );
}

import type { JSX } from "preact/jsx-runtime";

interface OGCardProps {
  title: string;
  titleSize: number;
  description: string;
}

/** The share image: the opening of a post page, without the contents list. */
export function OGCard({
  title,
  titleSize,
  description,
}: OGCardProps): JSX.Element {
  return (
    <div
      tw="flex h-full w-full flex-col items-center px-20 pt-20 pb-14"
      style={{ backgroundColor: "#fff", color: "#0d0d0d", fontFamily: "Inter" }}
    >
      <div tw="flex flex-1 flex-col items-center justify-center">
        <h1
          tw="m-0 text-center font-normal"
          style={{
            fontSize: titleSize,
            lineHeight: 1.04,
            letterSpacing: "-0.045em",
            maxWidth: 1000,
            textWrap: "balance",
          }}
        >
          {title}
        </h1>
        <p
          tw="m-0 mt-10 text-center"
          style={{
            color: "#1a1a1a",
            fontFamily: "Besley",
            fontSize: 30,
            lineHeight: 1.5,
            maxWidth: 860,
            textWrap: "balance",
          }}
        >
          {description}
        </p>
      </div>
      <div tw="mt-10 flex w-full items-center justify-between">
        <DottedLine />
        <span tw="text-2xl" style={{ letterSpacing: "-0.02em" }}>
          ezz.sh
        </span>
        <DottedLine />
      </div>
    </div>
  );
}

function DottedLine(): JSX.Element {
  return (
    <svg width="440" height="2" viewBox="0 0 440 2">
      <path
        d="M0 1h440"
        stroke="#757575"
        stroke-width="2"
        stroke-dasharray="2 8"
      />
    </svg>
  );
}

import "preact";

declare module "preact" {
  interface HTMLAttributes {
    /** Tailwind classes that Satori reads in the share images. */
    tw?: string;
  }
}

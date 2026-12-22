/** Accent colour pairs (icon colour + soft background) for playful highlights. */
export const accents = {
  brand: "bg-brand-subtle text-brand-fg",
  sky: "bg-sky-subtle text-sky",
  marigold: "bg-marigold-subtle text-marigold",
  peach: "bg-peach-subtle text-peach",
  teal: "bg-teal-subtle text-teal",
} as const;

export type Accent = keyof typeof accents;
